// ignore: deprecated_member_use
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:cho_sinh_vien/main.dart';
import 'package:cho_sinh_vien/models.dart';
import 'package:cho_sinh_vien/store.dart';
import 'package:cho_sinh_vien/support_pages.dart';
import 'package:cho_sinh_vien/categories_page.dart';

void main() {
  testWidgets('Category names reject empty and reserved names', (tester) async {
    await tester.pumpWidget(const MaterialApp(home: Scaffold(body: CategoryNameDialog())));
    await tester.tap(find.widgetWithText(FilledButton, 'Lưu'));
    await tester.pump();
    expect(find.text('Nhập tên ít nhất 2 ký tự'), findsOneWidget);
    await tester.enterText(find.byType(TextFormField), 'Tất cả');
    await tester.tap(find.widgetWithText(FilledButton, 'Lưu'));
    await tester.pump();
    expect(find.text('Tên này dành cho bộ lọc chung'), findsOneWidget);
  });

  testWidgets('Support request rejects short subject and description', (tester) async {
    await tester.pumpWidget(MaterialApp(home: SupportCreatePage(store: MarketStore())));
    await tester.enterText(find.byType(TextFormField).at(0), 'abc');
    await tester.enterText(find.byType(TextFormField).at(1), 'ngắn');
    final submit = find.widgetWithText(FilledButton, 'Gửi yêu cầu');
    await tester.ensureVisible(submit);
    await tester.tap(submit);
    await tester.pump();
    expect(find.text('Nhập tiêu đề ít nhất 5 ký tự'), findsOneWidget);
    expect(find.text('Mô tả ít nhất 10 ký tự'), findsOneWidget);
  });

  testWidgets('Unread notification opens its detail callback', (tester) async {
    var opened = false;
    final notification = MarketNotification.fromJson({
      'id': 'notification-test', 'kind': 'order', 'title': 'Đơn hàng được cập nhật',
      'body': 'Sách học tập: Đã xác nhận', 'createdAt': '2026-11-15T08:00:00Z',
      'readAt': null, 'data': {'orderId': 'order-test'},
    });
    await tester.pumpWidget(MaterialApp(home: Scaffold(body: NotificationTile(notification: notification, onTap: () => opened = true))));
    expect(find.byIcon(Icons.notifications_active_outlined), findsOneWidget);
    await tester.tap(find.text('Đơn hàng được cập nhật'));
    expect(opened, true);
    expect(tester.takeException(), isNull);
  });

  testWidgets('Notification detail shows body and a link to its related order', (tester) async {
    final notification = MarketNotification.fromJson({
      'id': 'notification-test', 'kind': 'order', 'title': 'Có đơn mua mới',
      'body': 'Sách học tập — chờ xác nhận', 'createdAt': '2026-11-15T08:00:00Z',
      'readAt': '2026-11-15T08:30:00Z', 'data': {'orderId': 'order-test'},
    });
    await tester.pumpWidget(MaterialApp(home: NotificationDetailPage(notification: notification)));
    expect(find.text('Sách học tập — chờ xác nhận'), findsOneWidget);
    expect(find.widgetWithText(FilledButton, 'Mở nội dung liên quan'), findsOneWidget);
  });

  testWidgets('Checkout displays the agreed price rather than the current listing price', (tester) async {
    final listing = Listing.fromJson({
      'id': 'test-listing', 'title': 'Sách thương lượng', 'description': 'Sách dùng kiểm thử',
      'price': 150000, 'category': 'Giáo trình', 'condition': 'Tốt', 'sellerId': 'seller',
      'sellerName': 'Người bán', 'location': 'Cổng trường',
    });
    await tester.pumpWidget(MaterialApp(home: CheckoutPage(listing: listing, offerId: 'offer', agreedPrice: 75000)));
    expect(find.text('75.000 đ'), findsOneWidget);
    expect(find.text('150.000 đ'), findsNothing);
    expect(find.text('Áp dụng giá đã thương lượng'), findsOneWidget);
  });

  testWidgets('Password editor validates length and confirmation', (tester) async {
    await tester.pumpWidget(const MaterialApp(home: AccountEditorPage(passwordMode: true)));
    final fields = find.byType(TextFormField);
    await tester.enterText(fields.at(0), 'CurrentPassword123!');
    await tester.enterText(fields.at(1), 'short');
    await tester.enterText(fields.at(2), 'other');
    final submit = find.widgetWithText(FilledButton, 'Đổi mật khẩu');
    await tester.ensureVisible(submit);
    await tester.tap(submit);
    await tester.pump();
    expect(find.text('Mật khẩu mới cần 8–128 ký tự'), findsOneWidget);
    expect(find.text('Mật khẩu nhập lại chưa khớp'), findsOneWidget);
  });

  testWidgets('Profile editor rejects empty names', (tester) async {
    await tester.pumpWidget(const MaterialApp(home: AccountEditorPage()));
    await tester.enterText(find.byType(TextFormField).first, ' ');
    final submit = find.widgetWithText(FilledButton, 'Lưu hồ sơ');
    await tester.ensureVisible(submit);
    await tester.tap(submit);
    await tester.pump();
    expect(find.text('Họ tên cần ít nhất 2 ký tự'), findsOneWidget);
  });

  testWidgets('Filters reject inverted prices', (tester) async {
    await tester.pumpWidget(const MaterialApp(home: ProductFiltersPage(initial: {})));
    final fields = find.byType(TextFormField);
    await tester.enterText(fields.at(0), '500000');
    await tester.enterText(fields.at(1), '100000');
    await tester.ensureVisible(find.text('Áp dụng'));
    await tester.tap(find.text('Áp dụng'));
    await tester.pump();
    expect(find.text('Giá đến phải lớn hơn hoặc bằng giá từ'), findsOneWidget);
  });

  testWidgets('Filters return criteria and reset clears them', (tester) async {
    Map<String, String>? result;
    await tester.pumpWidget(MaterialApp(home: Builder(builder: (context) => Scaffold(
      body: TextButton(onPressed: () async {
        result = await Navigator.push<Map<String, String>>(context, MaterialPageRoute(builder: (_) => const ProductFiltersPage(initial: {'location': 'Đà Nẵng'})));
      }, child: const Text('Mở bộ lọc')),
    ))));
    await tester.tap(find.text('Mở bộ lọc'));
    await tester.pumpAndSettle();
    await tester.enterText(find.byType(TextFormField).at(0), '90000');
    await tester.ensureVisible(find.text('Áp dụng'));
    await tester.tap(find.text('Áp dụng'));
    await tester.pumpAndSettle();
    expect(result, {'minPrice': '90000', 'location': 'Đà Nẵng', 'sort': 'newest'});
    await tester.tap(find.text('Mở bộ lọc'));
    await tester.pumpAndSettle();
    await tester.ensureVisible(find.text('Xóa bộ lọc'));
    await tester.tap(find.text('Xóa bộ lọc'));
    await tester.pumpAndSettle();
    expect(result, isEmpty);
  });
}
