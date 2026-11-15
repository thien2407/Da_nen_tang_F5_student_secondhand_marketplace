const categories = ['Tất cả', 'Giáo trình', 'Điện tử', 'Đồ gia dụng', 'Thời trang', 'Khác'];
const conditions = ['Như mới', 'Tốt', 'Đã sử dụng'];

String money(int amount) {
  final s = amount.toString();
  final b = StringBuffer();
  for (var i = 0; i < s.length; i++) {
    if (i > 0 && (s.length - i) % 3 == 0) b.write('.');
    b.write(s[i]);
  }
  return '${b.toString()} đ';
}

String absUrl(String? path) {
  if (path == null || path.isEmpty) return '';
  if (path.startsWith('http')) return path;
  return '$apiHost$path';
}

const apiHost = String.fromEnvironment('API_BASE', defaultValue: 'http://127.0.0.1:3000');

class MarketNotification {
  MarketNotification.fromJson(Map<String, dynamic> json)
      : id = json['id'] as String,
        kind = json['kind'] as String,
        title = json['title'] as String,
        body = json['body'] as String,
        createdAt = DateTime.parse(json['createdAt'] as String),
        read = json['readAt'] != null,
        data = Map<String, dynamic>.from(json['data'] as Map);
  final String id, kind, title, body;
  final DateTime createdAt;
  final bool read;
  final Map<String, dynamic> data;
}

class AppUser {
  AppUser({
    required this.id,
    required this.email,
    required this.name,
    this.studentId,
    this.university,
    required this.role,
    required this.verified,
    required this.banned,
  });
  final String id, email, name, role;
  final String? studentId, university;
  final bool verified, banned;
  bool get isAdmin => role == 'admin';
  factory AppUser.fromJson(Map<String, dynamic> j) => AppUser(
    id: j['id'] as String,
    email: j['email'] as String,
    name: j['name'] as String,
    studentId: j['studentId'] as String?,
    university: j['university'] as String?,
    role: j['role'] as String? ?? 'student',
    verified: j['verified'] == true,
    banned: j['banned'] == true,
  );
}

class Listing {
  Listing({
    required this.id,
    required this.title,
    required this.description,
    required this.price,
    required this.category,
    required this.condition,
    required this.sellerId,
    required this.sellerName,
    this.sellerUniversity,
    required this.sellerVerified,
    required this.location,
    this.imageUrl,
    required this.status,
    required this.createdAt,
    this.favorite = false,
    this.moderationStatus = 'approved',
    this.moderationReason = '',
  });
  final String id, title, description, category, condition, sellerId, sellerName, location, status, createdAt;
  final String? sellerUniversity, imageUrl;
  final String moderationStatus, moderationReason;
  final int price;
  final bool sellerVerified;
  bool favorite;
  factory Listing.fromJson(Map<String, dynamic> j) => Listing(
    id: j['id'] as String,
    title: j['title'] as String,
    description: j['description'] as String,
    price: (j['price'] as num).toInt(),
    category: j['category'] as String,
    condition: j['condition'] as String,
    sellerId: j['sellerId'] as String,
    sellerName: j['sellerName'] as String? ?? '',
    sellerUniversity: j['sellerUniversity'] as String?,
    sellerVerified: j['sellerVerified'] == true,
    location: j['location'] as String,
    imageUrl: j['imageUrl'] as String?,
    status: j['status'] as String? ?? 'Đang bán',
    createdAt: j['createdAt'] as String? ?? '',
    favorite: j['favorite'] == true,
    moderationStatus: j['moderationStatus'] as String? ?? 'approved',
    moderationReason: j['moderationReason'] as String? ?? '',
  );
}

class MarketOrder {
  MarketOrder({
    required this.id,
    required this.listingId,
    required this.title,
    required this.price,
    required this.buyerId,
    required this.sellerId,
    required this.buyerName,
    required this.sellerName,
    required this.address,
    required this.status,
    required this.createdAt,
    this.reviewed = false,
  });
  final bool reviewed;
  final String id, listingId, title, buyerId, sellerId, buyerName, sellerName, address, status, createdAt;
  final int price;
  factory MarketOrder.fromJson(Map<String, dynamic> j) => MarketOrder(
    reviewed: j['reviewed'] == true,
    id: j['id'] as String,
    listingId: j['listingId'] as String,
    title: j['title'] as String,
    price: (j['price'] as num).toInt(),
    buyerId: j['buyerId'] as String,
    sellerId: j['sellerId'] as String,
    buyerName: j['buyerName'] as String? ?? '',
    sellerName: j['sellerName'] as String? ?? '',
    address: j['address'] as String,
    status: j['status'] as String,
    createdAt: j['createdAt'] as String? ?? '',
  );
}

class ChatMessage {
  ChatMessage({
    required this.id,
    required this.listingId,
    required this.senderId,
    required this.receiverId,
    required this.text,
    required this.createdAt,
  });
  final String id, listingId, senderId, receiverId, text, createdAt;
  factory ChatMessage.fromJson(Map<String, dynamic> j) => ChatMessage(
    id: j['id'] as String,
    listingId: j['listingId'] as String,
    senderId: j['senderId'] as String,
    receiverId: j['receiverId'] as String,
    text: j['text'] as String,
    createdAt: j['createdAt'] as String? ?? '',
  );
}

class ChatPreview {
  ChatPreview({
    required this.listingId,
    required this.listingTitle,
    required this.otherId,
    required this.otherName,
    required this.lastText,
  });
  final String listingId, listingTitle, otherId, otherName, lastText;
  factory ChatPreview.fromJson(Map<String, dynamic> j) => ChatPreview(
    listingId: j['listingId'] as String,
    listingTitle: j['listingTitle'] as String,
    otherId: j['otherId'] as String,
    otherName: j['otherName'] as String,
    lastText: j['lastText'] as String? ?? '',
  );
}
