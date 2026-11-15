import 'dart:convert';
import 'dart:typed_data';
import 'dart:async';
import 'package:http/http.dart' as http;
import 'package:http_parser/http_parser.dart';
import 'package:image_picker/image_picker.dart';
import 'config.dart';

class ApiException implements Exception {
  ApiException(this.message, {this.statusCode});
  final String message;
  final int? statusCode;
  @override
  String toString() => message;
}

class Api {
  Api({http.Client? client}) : _client = client ?? http.Client();
  final http.Client _client;
  static const requestTimeout = Duration(seconds: 8);
  MediaType _imageType(XFile image) {
    final name = image.name.toLowerCase();
    return MediaType.parse(image.mimeType ?? (name.endsWith('.png') ? 'image/png' : name.endsWith('.webp') ? 'image/webp' : 'image/jpeg'));
  }
  Future<Uint8List> getBytes(String path) async {
    final response = await http.get(Uri.parse('$apiBase$path'), headers: _headers);
    if (response.statusCode >= 400) _decode(response);
    return response.bodyBytes;
  }

  Future<dynamic> createSupport({required String subject, required String category, required String message, XFile? image}) async {
    final request = http.MultipartRequest('POST', Uri.parse('$apiBase/api/support'));
    if (token != null) request.headers['Authorization'] = 'Bearer $token';
    request.fields.addAll({'subject': subject, 'category': category, 'message': message});
    if (image != null) request.files.add(http.MultipartFile.fromBytes('image', await image.readAsBytes(), filename: image.name, contentType: _imageType(image)));
    return _decode(await http.Response.fromStream(await request.send()));
  }
  String? token;
  Map<String, String> get _headers => {
    'Content-Type': 'application/json',
    if (token != null) 'Authorization': 'Bearer $token',
  };

  Future<dynamic> get(String path, {String? tokenOverride}) async {
    final res = await _client.get(Uri.parse('$apiBase$path'), headers: {..._headers, if (tokenOverride != null) 'Authorization': 'Bearer $tokenOverride'}).timeout(requestTimeout);
    return _decode(res);
  }

  Future<dynamic> post(String path, [Map<String, dynamic>? body]) async {
    final res = await _client.post(Uri.parse('$apiBase$path'), headers: _headers, body: jsonEncode(body ?? {})).timeout(requestTimeout);
    return _decode(res);
  }

  Future<dynamic> patch(String path, [Map<String, dynamic>? body]) async {
    final res = await _client.patch(Uri.parse('$apiBase$path'), headers: _headers, body: jsonEncode(body ?? {})).timeout(requestTimeout);
    return _decode(res);
  }

  Future<dynamic> delete(String path) async {
    final res = await _client.delete(Uri.parse('$apiBase$path'), headers: _headers).timeout(requestTimeout);
    return _decode(res);
  }

  Future<dynamic> put(String path, [Map<String, dynamic>? body, String? tokenOverride]) async {
    final res = await _client.put(Uri.parse('$apiBase$path'), headers: {..._headers, if (tokenOverride != null) 'Authorization': 'Bearer $tokenOverride'}, body: jsonEncode(body ?? {})).timeout(requestTimeout);
    return _decode(res);
  }

  Future<dynamic> sendListing({
    String? id,
    required String title,
    required String description,
    required String price,
    required String category,
    required String condition,
    required String location,
    XFile? image,
  }) async {
    final uri = Uri.parse(id == null ? '$apiBase/api/listings' : '$apiBase/api/listings/$id');
    final req = http.MultipartRequest(id == null ? 'POST' : 'PUT', uri);
    if (token != null) req.headers['Authorization'] = 'Bearer $token';
    req.fields.addAll({
      'title': title,
      'description': description,
      'price': price,
      'category': category,
      'condition': condition,
      'location': location,
    });
    if (image != null) {
      final bytes = await image.readAsBytes();
      req.files.add(http.MultipartFile.fromBytes('image', bytes, filename: image.name, contentType: _imageType(image)));
    }
    final streamed = await req.send();
    final res = await http.Response.fromStream(streamed);
    return _decode(res);
  }

  dynamic _decode(http.Response res) {
    dynamic data;
    try { data = res.body.isEmpty ? {} : jsonDecode(res.body); }
    on FormatException { throw ApiException('Máy chủ trả dữ liệu không hợp lệ', statusCode: res.statusCode); }
    if (res.statusCode >= 400) {
      throw ApiException(data is Map ? (data['error']?.toString() ?? 'Lỗi máy chủ') : 'Lỗi máy chủ', statusCode: res.statusCode);
    }
    return data;
  }
}
