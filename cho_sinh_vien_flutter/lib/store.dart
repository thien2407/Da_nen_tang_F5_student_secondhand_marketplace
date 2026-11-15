import 'package:flutter/foundation.dart';
import 'package:image_picker/image_picker.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:socket_io_client/socket_io_client.dart' as io;
import 'api.dart';
import 'config.dart';
import 'models.dart';

class MarketStore extends ChangeNotifier {
  List<String> activeCategoryNames = categories.skip(1).toList();
  List<String> get categoryNames => ['Tất cả', ...activeCategoryNames];
  Future<void> refreshCategories({bool notify = true}) async {
    final result = await api.get('/api/categories');
    activeCategoryNames = (result['categories'] as List).map((c) => c['name'] as String).toList();
    if (notify) notifyListeners();
  }
  final unreadNotifications = ValueNotifier<int>(0);
  final notificationChanges = ValueNotifier<int>(0);
  Future<void> refreshNotificationCount() async {
    final token = api.token;
    if (token == null) return;
    try {
      final data = await api.get('/api/notifications?limit=1');
      if (api.token == token) unreadNotifications.value = (data['unreadCount'] as num).toInt();
    } catch (_) { /* Keep the last known count while offline. */ }
  }
  void refreshReviews() => notifyListeners();
  Future<void> updateProfile(String name, String studentId, String university) async {
    final data = await api.patch('/api/me', {'name': name, 'studentId': studentId, 'university': university});
    user = AppUser.fromJson(Map<String, dynamic>.from(data['user'] as Map));
    notifyListeners();
  }

  Future<void> changePassword(String currentPassword, String newPassword) async {
    await api.post('/api/me/password', {'currentPassword': currentPassword, 'newPassword': newPassword});
    await logout();
  }
  final api = Api();
  AppUser? user;
  bool initialized = false;
  io.Socket? socket;

  bool get signedIn => user != null;
  bool get isAdmin => user?.isAdmin == true;
  String get currentName => user?.name ?? '';
  String? get currentUserId => user?.id;

  Future<void> load() async {
    try { await refreshCategories(notify: false); } catch (_) { /* Retain built-in categories until the API is reachable. */ }
    final p = await SharedPreferences.getInstance();
    api.token = p.getString('token');
    if (api.token != null) {
      try {
        final data = await api.get('/api/me');
        user = AppUser.fromJson(Map<String, dynamic>.from(data['user'] as Map));
        _connectSocket();
      } catch (_) {
        api.token = null;
        user = null;
      }
    }
    initialized = true;
    notifyListeners();
  }

  Future<void> _persist() async {
    final p = await SharedPreferences.getInstance();
    if (api.token == null) {
      await p.remove('token');
    } else {
      await p.setString('token', api.token!);
    }
  }

  void _connectSocket() {
    socket?.dispose();
    if (api.token == null) return;
    socket = io.io(apiBase, io.OptionBuilder().setTransports(['websocket']).setAuth({'token': api.token}).enableAutoConnect().build());
    socket!.on('chat:new', (_) => notifyListeners());
    socket!.on('order:new', (_) => notifyListeners());
    socket!.on('order:update', (_) => notifyListeners());
    socket!.on('offer:update', (_) => notifyListeners());
    socket!.on('categories:update', (_) => refreshCategories().catchError((_) {}));
    void notificationChanged(dynamic _) {
      refreshNotificationCount();
      notificationChanges.value++;
    }
    socket!.on('notification:new', notificationChanged);
    socket!.on('notification:read', notificationChanged);
    socket!.on('connect', (_) => refreshNotificationCount());
    refreshNotificationCount();
  }

  Future<void> login(String email, String password) async {
    final data = await api.post('/api/auth/login', {'email': email, 'password': password});
    api.token = data['token'] as String;
    user = AppUser.fromJson(Map<String, dynamic>.from(data['user'] as Map));
    await _persist();
    _connectSocket();
    notifyListeners();
  }

  Future<String> register({
    required String email,
    required String password,
    required String name,
    String? studentId,
    String? university,
  }) async {
    final data = await api.post('/api/auth/register', {
      'email': email,
      'password': password,
      'name': name,
      'studentId': studentId,
      'university': university,
    });
    await login(email, password);
    return data['verifyCode'] as String? ?? '';
  }

  Future<void> verify(String code) async {
    final data = await api.post('/api/auth/verify', {'code': code});
    user = AppUser.fromJson(Map<String, dynamic>.from(data['user'] as Map));
    notifyListeners();
  }

  Future<String> resendCode() async {
    final data = await api.post('/api/auth/resend-code');
    return data['verifyCode'] as String? ?? '';
  }

  Future<void> logout() async {
    unreadNotifications.value = 0;
    socket?.dispose();
    socket = null;
    api.token = null;
    user = null;
    await _persist();
    notifyListeners();
  }

  Future<List<Listing>> listings({String q = '', String category = 'Tất cả', Map<String, String> filters = const {}}) async {
    final query = Uri(queryParameters: {'q': q, 'category': category, ...filters}).query;
    final data = await api.get('/api/listings?$query');
    return (data['listings'] as List).map((e) => Listing.fromJson(Map<String, dynamic>.from(e as Map))).toList();
  }

  Future<Listing> listing(String id) async {
    final data = await api.get('/api/listings/$id');
    return Listing.fromJson(Map<String, dynamic>.from(data['listing'] as Map));
  }

  Future<List<Listing>> myListings() async {
    final data = await api.get('/api/me/listings');
    return (data['listings'] as List).map((e) => Listing.fromJson(Map<String, dynamic>.from(e as Map))).toList();
  }

  Future<List<Listing>> favorites() async {
    final data = await api.get('/api/favorites');
    return (data['listings'] as List).map((e) => Listing.fromJson(Map<String, dynamic>.from(e as Map))).toList();
  }

  Future<bool> toggleFavorite(String id) async {
    final data = await api.post('/api/listings/$id/favorite');
    notifyListeners();
    return data['favorite'] == true;
  }

  Future<void> saveListing({
    String? id,
    required String title,
    required String description,
    required String price,
    required String category,
    required String condition,
    required String location,
    XFile? image,
  }) async {
    await api.sendListing(
      id: id,
      title: title,
      description: description,
      price: price,
      category: category,
      condition: condition,
      location: location,
      image: image,
    );
    notifyListeners();
  }

  Future<void> setListingStatus(String id, String status) async {
    await api.patch('/api/listings/$id/status', {'status': status});
    notifyListeners();
  }

  Future<void> placeOrder(String listingId, String address, {String? offerId}) async {
    await api.post('/api/orders', {'listingId': listingId, 'address': address, if (offerId != null) 'offerId': offerId});
    notifyListeners();
  }

  Future<List<MarketOrder>> orders() async {
    final data = await api.get('/api/orders');
    return (data['orders'] as List).map((e) => MarketOrder.fromJson(Map<String, dynamic>.from(e as Map))).toList();
  }

  Future<void> updateOrder(String id, String status) async {
    await api.patch('/api/orders/$id', {'status': status});
    notifyListeners();
  }

  Future<List<ChatPreview>> chats() async {
    final data = await api.get('/api/chats');
    return (data['chats'] as List).map((e) => ChatPreview.fromJson(Map<String, dynamic>.from(e as Map))).toList();
  }

  Future<List<ChatMessage>> messages(String listingId, String otherId) async {
    final data = await api.get('/api/chats/$listingId/$otherId');
    return (data['messages'] as List).map((e) => ChatMessage.fromJson(Map<String, dynamic>.from(e as Map))).toList();
  }

  Future<void> sendMessage(String listingId, String otherId, String text) async {
    await api.post('/api/chats/$listingId/$otherId', {'text': text});
    notifyListeners();
  }

  Future<void> report(String listingId, String reason) async {
    await api.post('/api/reports', {'listingId': listingId, 'reason': reason});
  }

  Future<Map<String, dynamic>> adminStats() async => Map<String, dynamic>.from(await api.get('/api/admin/stats') as Map);
  Future<List<AppUser>> adminUsers() async {
    final data = await api.get('/api/admin/users');
    return (data['users'] as List).map((e) => AppUser.fromJson(Map<String, dynamic>.from(e as Map))).toList();
  }

  Future<void> adminPatchUser(String id, Map<String, dynamic> body) async {
    await api.patch('/api/admin/users/$id', body);
    notifyListeners();
  }

  Future<List<Listing>> adminListings() async {
    final data = await api.get('/api/admin/listings');
    return (data['listings'] as List).map((e) => Listing.fromJson(Map<String, dynamic>.from(e as Map))).toList();
  }

  Future<void> adminHide(String id) async {
    await api.delete('/api/admin/listings/$id');
    notifyListeners();
  }

  Future<List<MarketOrder>> adminOrders() async {
    final data = await api.get('/api/admin/orders');
    return (data['orders'] as List).map((e) => MarketOrder.fromJson(Map<String, dynamic>.from(e as Map))).toList();
  }

  Future<List<Map<String, dynamic>>> adminReports() async {
    final data = await api.get('/api/admin/reports');
    return (data['reports'] as List).map((e) => Map<String, dynamic>.from(e as Map)).toList();
  }

  Future<void> resolveReport(String id) async {
    await api.patch('/api/admin/reports/$id', {'status': 'Đã xử lý'});
    notifyListeners();
  }
}
