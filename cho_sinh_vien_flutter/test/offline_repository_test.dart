import 'dart:convert';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:cho_sinh_vien/api.dart';
import 'package:cho_sinh_vien/offline_repository.dart';

void main() {
  setUp(() => SharedPreferences.setMockInitialValues({}));

  test('Cache survives repository restart and preserves auth errors', () async {
    var connected = true;
    var denied = false;
    final api = Api(client: MockClient((request) async {
      if (!connected) throw http.ClientException('offline');
      return http.Response(denied ? '{"error":"denied"}' : '{"listings":[{"id":"book","title":"Book"}]}', denied ? 403 : 200);
    }));
    final repo = OfflineRepository(api); await repo.setOwner('a');
    await repo.read('/api/listings?q=book');
    connected = false;
    final restarted = OfflineRepository(api); await restarted.setOwner('a');
    expect((await restarted.read('/api/listings?q=book'))['listings'].first['id'], 'book');
    expect(restarted.status.value.offline, true);
    expect((await restarted.read('/api/listings/book'))['listing']['id'], 'book');
    connected = true; denied = true;
    await expectLater(restarted.read('/api/listings?q=book'), throwsA(isA<ApiException>()));
    await restarted.setOwner('b'); connected = false;
    await expectLater(restarted.read('/api/listings?q=book'), throwsA(isA<http.ClientException>()));
  });

  test('Outbox survives restart, coalesces intent and retries lost replies safely', () async {
    var connected = false, loseReply = false, favorite = false;
    final api = Api(client: MockClient((request) async {
      if (!connected) throw http.ClientException('offline');
      if (request.method == 'PUT') {
        favorite = jsonDecode(request.body)['favorite'] as bool;
        if (loseReply) { loseReply = false; throw http.ClientException('reply lost'); }
      }
      return http.Response('{}', 200);
    }))..token = 'session-a';
    final repo = OfflineRepository(api); await repo.setOwner('a');
    await repo.setFavorite('book', true);
    await repo.setFavorite('book', false);
    await repo.setFavorite('book', true);
    await repo.sync(force: true);
    expect(repo.status.value.pending, 1);
    final restarted = OfflineRepository(api); await restarted.setOwner('a');
    expect((await restarted.pendingFavorites()).length, 1);
    connected = true; loseReply = true;
    await restarted.sync(force: true);
    expect(favorite, true); expect(restarted.status.value.pending, 1);
    await restarted.sync(force: true);
    expect(favorite, true); expect(restarted.status.value.pending, 0);
  });

  test('Rejected replay remains visible and logout clears private cache and queue', () async {
    final api = Api(client: MockClient((_) async => http.Response('{"error":"expired"}', 401)))..token = 'expired';
    final repo = OfflineRepository(api); await repo.setOwner('a');
    await repo.setFavorite('book', true);
    await repo.sync(force: true);
    expect(repo.status.value.pending, 1);
    expect(repo.status.value.message, contains('expired'));
    await repo.setOwner(null, clearPrevious: true);
    await repo.setOwner('a');
    expect(await repo.pendingFavorites(), isEmpty);
  });

  test('Acknowledged favorite is retained in cache if the network drops again', () async {
    var online = true;
    final api = Api(client: MockClient((request) async {
      if (!online) throw http.ClientException('offline');
      return http.Response(request.url.path == '/api/listings/book' ? '{"listing":{"id":"book","favorite":false}}' : '{}', 200);
    }))..token = 'session-a';
    final repo = OfflineRepository(api); await repo.setOwner('a');
    await repo.read('/api/listings/book');
    await repo.setFavorite('book', true);
    await repo.sync(force: true);
    online = false;
    expect((await repo.read('/api/listings/book'))['listing']['favorite'], true);
  });

  test('Switching session during a replay never sends the next item with the new token', () async {
    late Api api;
    final sent = <String>[];
    api = Api(client: MockClient((request) async {
      sent.add(request.headers['Authorization']!);
      if (request.method == 'PUT') api.token = 'session-b';
      return http.Response('{}', 200);
    }))..token = 'session-a';
    final repo = OfflineRepository(api); await repo.setOwner('a');
    await repo.setFavorite('one', true); await repo.setFavorite('two', true);
    await repo.sync(force: true);
    expect(sent, ['Bearer session-a', 'Bearer session-a']);
    expect((await repo.pendingFavorites()).length, 1);
    await repo.setOwner('b'); expect(await repo.pendingFavorites(), isEmpty);
  });
}
