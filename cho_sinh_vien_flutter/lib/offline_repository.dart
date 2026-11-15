import 'dart:async';
import 'dart:convert';
import 'dart:math';
import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';
import 'api.dart';

class SyncStatus {
  const SyncStatus({this.offline = false, this.pending = 0, this.syncing = false, this.message = '', this.cachedAt});
  final bool offline, syncing;
  final int pending;
  final String message;
  final DateTime? cachedAt;
}

/// Persists small JSON snapshots and an account-scoped, desired-state outbox.
/// Payments, orders, chat and moderation always require a server response.
class OfflineRepository {
  OfflineRepository(this.api);
  final Api api;
  final status = ValueNotifier<SyncStatus>(const SyncStatus());
  String _owner = 'guest';
  int _epoch = 0;
  Future<void> _tail = Future.value();
  bool _syncing = false;
  int _failures = 0;
  DateTime? _retryAfter;
  String get _prefix => 'csv.offline.v1.$_owner.';
  String get _queueKey => '${_prefix}outbox';
  bool _networkError(Object error) => error is TimeoutException || error is http.ClientException;
  Future<T> _locked<T>(Future<T> Function() operation) {
    final result = _tail.then((_) => operation());
    _tail = result.then<void>((_) {}, onError: (Object _, StackTrace __) {});
    return result;
  }
  List<Map<String, dynamic>> _queue(SharedPreferences prefs, String key) =>
    (jsonDecode(prefs.getString(key) ?? '[]') as List).map((x) => Map<String, dynamic>.from(x as Map)).toList();
  Future<void> setOwner(String? id, {bool clearPrevious = false}) => _locked(() async {
    final prefs = await SharedPreferences.getInstance();
    final old = _prefix;
    _epoch++;
    if (clearPrevious) for (final key in prefs.getKeys().where((k) => k.startsWith(old)).toList()) { await prefs.remove(key); }
    _owner = id ?? 'guest';
    _failures = 0; _retryAfter = null;
    status.value = SyncStatus(pending: _queue(prefs, _queueKey).length);
  });

  Future<dynamic> read(String path) async {
    final epoch = _epoch, prefix = _prefix;
    final prefs = await SharedPreferences.getInstance();
    try {
      final value = await api.get(path);
      if (epoch != _epoch) throw ApiException('Tài khoản đã thay đổi, hãy tải lại');
      await prefs.setString('${prefix}cache.$path', jsonEncode({'at': DateTime.now().toUtc().toIso8601String(), 'data': value}));
      // Bound the cache; snapshots contain text metadata, not image files.
      final keys = prefs.getKeys().where((k) => k.startsWith('${prefix}cache.')).toList();
      if (keys.length > 80) {
        keys.sort((a, b) => (prefs.getString(a) ?? '').compareTo(prefs.getString(b) ?? ''));
        for (final key in keys.take(keys.length - 80)) { await prefs.remove(key); }
      }
      status.value = SyncStatus(pending: _queue(prefs, _queueKey).length, syncing: _syncing);
      return value;
    } catch (error) {
      if (epoch != _epoch || !_networkError(error)) rethrow;
      final cached = prefs.getString('${prefix}cache.$path');
      status.value = SyncStatus(offline: true, pending: _queue(prefs, _queueKey).length, message: cached == null ? 'Chưa có dữ liệu đã lưu cho trang này' : 'Đang xem dữ liệu đã lưu', cachedAt: cached == null ? null : DateTime.tryParse(jsonDecode(cached)['at'] as String));
      if (cached == null) {
        if (path == '/api/favorites' && _owner != 'guest') return {'listings': <dynamic>[]};
        if (RegExp(r'^/api/listings/[^/?]+$').hasMatch(path)) {
          final listing = await cachedListing(path.split('/').last);
          if (listing != null) return {'listing': listing};
        }
        rethrow;
      }
      return jsonDecode(cached)['data'];
    }
  }

  Future<Map<String, dynamic>?> cachedListing(String id) async {
    final prefs = await SharedPreferences.getInstance();
    final direct = prefs.getString('${_prefix}cache./api/listings/$id');
    if (direct != null) return Map<String, dynamic>.from(jsonDecode(direct)['data']['listing'] as Map);
    for (final key in prefs.getKeys().where((k) => k.startsWith('${_prefix}cache./api/listings?') || k == '${_prefix}cache./api/favorites')) {
      final rows = jsonDecode(prefs.getString(key)!)['data']['listings'] as List;
      for (final row in rows) { if (row['id'] == id) return Map<String, dynamic>.from(row as Map); }
    }
    return null;
  }

  Future<bool> setFavorite(String id, bool desired, {Map<String, dynamic>? listing}) => _locked(() async {
    if (_owner == 'guest') throw ApiException('Cần đăng nhập');
    final prefs = await SharedPreferences.getInstance();
    final entries = _queue(prefs, _queueKey)..removeWhere((x) => x['listingId'] == id);
    entries.add({'listingId': id, 'favorite': desired, 'listing': listing});
    // Persist intent BEFORE sending. A lost HTTP response is safe to retry.
    await prefs.setString(_queueKey, jsonEncode(entries));
    status.value = SyncStatus(offline: status.value.offline, pending: entries.length);
    return desired;
  });

  Future<List<Map<String, dynamic>>> pendingFavorites() async {
    final prefs = await SharedPreferences.getInstance();
    return _queue(prefs, _queueKey);
  }

  Future<void> _acknowledgeFavorite(SharedPreferences prefs, Map<String, dynamic> entry) async {
    for (final key in prefs.getKeys().where((k) => k.startsWith('${_prefix}cache.')).toList()) {
      final cached = jsonDecode(prefs.getString(key)!) as Map<String, dynamic>;
      final data = cached['data'];
      if (data is! Map) continue;
      final rows = data['listings'];
      if (rows is List) {
        for (final row in rows) { if (row['id'] == entry['listingId']) row['favorite'] = entry['favorite']; }
        if (key.endsWith('/api/favorites')) {
          rows.removeWhere((row) => row['id'] == entry['listingId']);
          if (entry['favorite'] == true && entry['listing'] != null) rows.add({...entry['listing'] as Map, 'favorite': true});
        }
      }
      if (data['listing'] is Map && data['listing']['id'] == entry['listingId']) data['listing']['favorite'] = entry['favorite'];
      await prefs.setString(key, jsonEncode(cached));
    }
  }

  Future<void> sync({bool force = false}) => _locked(() async {
    if (_syncing || _owner == 'guest' || api.token == null) return;
    if (!force && _retryAfter != null && DateTime.now().isBefore(_retryAfter!)) return;
    final prefs = await SharedPreferences.getInstance();
    var entries = _queue(prefs, _queueKey);
    if (entries.isEmpty) return;
    _syncing = true;
    final token = api.token;
    status.value = SyncStatus(pending: entries.length, syncing: true);
    try {
      // Revalidate the session before replaying any locally persisted intent.
      await api.get('/api/me', tokenOverride: token);
      while (entries.isNotEmpty) {
        if (api.token != token) return;
        final first = entries.first;
        await api.put('/api/listings/${Uri.encodeComponent(first['listingId'] as String)}/favorite', {'favorite': first['favorite']}, token);
        await _acknowledgeFavorite(prefs, first);
        entries.removeAt(0);
        await prefs.setString(_queueKey, jsonEncode(entries));
      }
      _failures = 0; _retryAfter = null;
      status.value = const SyncStatus(message: 'Đã đồng bộ yêu thích');
    } catch (error) {
      final network = _networkError(error);
      _failures++;
      _retryAfter = DateTime.now().add(Duration(seconds: network ? min(300, 5 * (1 << min(_failures, 5))) + Random().nextInt(5) : 300));
      // Keep rejected intents visible. Never silently call them successful.
      status.value = SyncStatus(offline: network, pending: entries.length, message: network ? 'Đang chờ kết nối để đồng bộ' : 'Không đồng bộ được: $error');
    } finally { _syncing = false; }
  });

  Future<void> discardPending() => _locked(() async {
    final prefs = await SharedPreferences.getInstance(); await prefs.remove(_queueKey);
    status.value = SyncStatus(offline: status.value.offline);
  });
}
