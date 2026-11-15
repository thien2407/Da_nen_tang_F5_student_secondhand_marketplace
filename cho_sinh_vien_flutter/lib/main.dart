// Retain compatibility with Flutter versions that bundle Material in flutter.
// ignore: deprecated_member_use
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'api.dart';
import 'models.dart';
import 'store.dart';
import 'support_pages.dart';
import 'categories_page.dart';
import 'offline_repository.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const StudentMarketApp());
}

final market = MarketStore();

class StudentMarketApp extends StatefulWidget {
  const StudentMarketApp({super.key});
  @override
  State<StudentMarketApp> createState() => _StudentMarketAppState();
}

class _StudentMarketAppState extends State<StudentMarketApp> {
  @override
  void initState() {
    super.initState();
    market.load();
  }

  @override
  Widget build(BuildContext context) => AnimatedBuilder(
    animation: market,
    builder: (context, _) => MaterialApp(
      title: 'Chợ Sinh Viên',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFF176B5B)),
        useMaterial3: true,
        scaffoldBackgroundColor: const Color(0xFFF6F8F7),
        inputDecorationTheme: const InputDecorationTheme(border: OutlineInputBorder()),
      ),
      home: market.initialized ? const HomePage() : const Scaffold(body: Center(child: CircularProgressIndicator())),
    ),
  );
}

void notice(BuildContext context, String message) {
  ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(message)));
}

Future<bool> ensureLogin(BuildContext context) async {
  if (market.signedIn) return true;
  await Navigator.push(context, MaterialPageRoute(builder: (_) => const LoginPage()));
  return market.signedIn;
}

Future<bool> ensureVerified(BuildContext context) async {
  if (!await ensureLogin(context) || !context.mounted) return false;
  if (market.user!.verified || market.isAdmin) return true;
  await Navigator.push(context, MaterialPageRoute(builder: (_) => const VerifyPage()));
  return market.user?.verified == true || market.isAdmin;
}

Widget listingImage(Listing listing, {double? height, double width = 112}) {
  final url = absUrl(listing.imageUrl);
  if (url.isEmpty) {
    return Container(
      width: width,
      height: height ?? 125,
      color: const Color(0xFFE0EFEA),
      child: Icon(categoryIcon(listing.category), size: 54, color: const Color(0xFF176B5B)),
    );
  }
  return Image.network(url, key: ValueKey('${listing.id}:$url'), width: width, height: height ?? 125, fit: BoxFit.cover, gaplessPlayback: false,
    errorBuilder: (_, __, ___) => Container(width: width, height: height ?? 125, color: const Color(0xFFE0EFEA),
      child: const Column(mainAxisAlignment: MainAxisAlignment.center, children: [Icon(Icons.broken_image_outlined), Text('Lỗi tải ảnh', style: TextStyle(fontSize: 11))])));
}

IconData categoryIcon(String name) => switch (name) {
  'Giáo trình' => Icons.menu_book_rounded,
  'Điện tử' => Icons.laptop_rounded,
  'Đồ gia dụng' => Icons.chair_alt_rounded,
  'Thời trang' => Icons.checkroom_rounded,
  _ => Icons.inventory_2_outlined,
};

class HomePage extends StatefulWidget {
  const HomePage({super.key});
  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  int index = 0;
  String search = '';
  String category = 'Tất cả';
  Map<String, String> filters = {};
  List<Listing> items = [];
  bool loading = true;

  Future<void> refresh() async {
    setState(() => loading = true);
    try {
      await market.refreshCategories(notify: false);
      if (!market.categoryNames.contains(category)) category = 'Tất cả';
      items = index == 1
          ? (market.signedIn ? await market.favorites() : [])
          : index == 2
              ? (market.signedIn ? await market.myListings() : [])
              : await market.listings(q: search, category: category, filters: filters);
    } catch (e) {
      if (mounted) notice(context, e.toString());
    }
    if (mounted) setState(() => loading = false);
  }

  @override
  void initState() {
    super.initState();
    market.addListener(refresh);
    refresh();
  }

  @override
  void dispose() {
    market.removeListener(refresh);
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final pages = [buildExplore(), buildList(items, empty: 'Bạn chưa lưu sản phẩm nào', needAuth: 'Đăng nhập để lưu sản phẩm yêu thích'),
      buildMine(), const ChatsPage(), const ProfilePage()];
    return Scaffold(
      appBar: AppBar(
        title: Text(['Chợ Sinh Viên', 'Đã yêu thích', 'Tin của tôi', 'Tin nhắn', 'Tài khoản'][index]),
        actions: [
          if (index < 3) IconButton(onPressed: loading ? null : refresh, icon: const Icon(Icons.refresh), tooltip: 'Làm mới sản phẩm'),
          if (market.signedIn)
            ValueListenableBuilder<int>(valueListenable: market.unreadNotifications, builder: (context, count, _) => IconButton(
              tooltip: 'Thông báo',
              icon: Badge(isLabelVisible: count > 0, label: Text(count > 99 ? '99+' : '$count'), child: const Icon(Icons.notifications_outlined)),
              onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const NotificationsPage())),
            )),
          if (index == 0)
            IconButton(
              onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const OrdersPage())),
              icon: const Icon(Icons.receipt_long_outlined),
              tooltip: 'Đơn hàng',
            ),
        ],
      ),
      body: Column(children: [
        ValueListenableBuilder<SyncStatus>(valueListenable: market.offline.status, builder: (context, state, _) {
          if (!state.offline && state.pending == 0 && state.message.isEmpty) return const SizedBox.shrink();
          return Material(color: state.offline ? Colors.amber.shade100 : Colors.green.shade50, child: ListTile(
            dense: true, leading: Icon(state.offline ? Icons.cloud_off : Icons.sync),
            title: Text(state.offline ? 'Mất kết nối • Dữ liệu đã lưu' : '${state.pending} thay đổi chờ đồng bộ'),
            subtitle: Text('${state.message}${state.cachedAt == null ? '' : '\nLưu lúc ${state.cachedAt!.toLocal()}'}'),
            trailing: Row(mainAxisSize: MainAxisSize.min, children: [
              TextButton(onPressed: state.syncing ? null : () async { await market.syncOffline(); await refresh(); }, child: const Text('Đồng bộ')),
              if (state.pending > 0) PopupMenuButton<String>(enabled: !state.syncing,
                itemBuilder: (_) => [const PopupMenuItem(value: 'discard', child: Text('Bỏ thay đổi chờ gửi'))],
                onSelected: (_) async { await market.offline.discardPending(); await refresh(); }),
            ]),
          ));
        }),
        Expanded(child: loading && index < 3 ? const Center(child: CircularProgressIndicator()) : pages[index]),
      ]),
      floatingActionButton: index == 2
          ? FloatingActionButton.extended(
              onPressed: () async {
                if (await ensureVerified(context) && context.mounted) {
                  await Navigator.push(context, MaterialPageRoute(builder: (_) => const ListingEditor()));
                  refresh();
                }
              },
              icon: const Icon(Icons.add),
              label: const Text('Đăng bán'),
            )
          : null,
      bottomNavigationBar: NavigationBar(
        selectedIndex: index,
        onDestinationSelected: (i) {
          setState(() => index = i);
          refresh();
        },
        destinations: const [
          NavigationDestination(icon: Icon(Icons.home_outlined), selectedIcon: Icon(Icons.home), label: 'Trang chủ'),
          NavigationDestination(icon: Icon(Icons.favorite_border), selectedIcon: Icon(Icons.favorite), label: 'Yêu thích'),
          NavigationDestination(icon: Icon(Icons.add_box_outlined), selectedIcon: Icon(Icons.add_box), label: 'Đăng bán'),
          NavigationDestination(icon: Icon(Icons.chat_bubble_outline), selectedIcon: Icon(Icons.chat_bubble), label: 'Tin nhắn'),
          NavigationDestination(icon: Icon(Icons.person_outline), selectedIcon: Icon(Icons.person), label: 'Cá nhân'),
        ],
      ),
    );
  }

  Widget buildList(List<Listing> data, {required String empty, required String needAuth}) {
    if (!market.signedIn) return Center(child: Text(needAuth));
    if (data.isEmpty) return EmptyState(icon: Icons.inventory_2_outlined, text: empty);
    return ListView(padding: const EdgeInsets.all(16), children: data.map((p) => ListingCard(listing: p, onOpen: () async {
      await Navigator.push(context, MaterialPageRoute(builder: (_) => ListingDetail(id: p.id)));
      refresh();
    })).toList());
  }

  Widget buildMine() {
    if (!market.signedIn) {
      return Center(child: FilledButton(onPressed: () => ensureLogin(context), child: const Text('Đăng nhập để đăng bán')));
    }
    return buildList(items, empty: 'Chưa có tin đăng, hãy chọn Đăng bán', needAuth: '');
  }

  Widget buildExplore() => ListView(padding: const EdgeInsets.all(16), children: [
    Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(color: const Color(0xFF176B5B), borderRadius: BorderRadius.circular(18)),
      child: const Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text('Mua đồ cũ, tiết kiệm hơn', style: TextStyle(color: Colors.white, fontSize: 21, fontWeight: FontWeight.bold)),
        SizedBox(height: 6),
        Text('Kết nối sinh viên – trao đổi dễ dàng', style: TextStyle(color: Colors.white70)),
      ]),
    ),
    const SizedBox(height: 16),
    TextField(
      onSubmitted: (v) { search = v; refresh(); },
      decoration: const InputDecoration(hintText: 'Tìm sách, laptop, đồ dùng...', prefixIcon: Icon(Icons.search), filled: true, fillColor: Colors.white),
    ),
    const SizedBox(height: 12),
    OutlinedButton.icon(
      icon: const Icon(Icons.tune), label: Text(filters.isEmpty ? 'Lọc và sắp xếp' : 'Lọc và sắp xếp (đang áp dụng)'),
      onPressed: () async {
        final result = await Navigator.push<Map<String, String>>(context, MaterialPageRoute(builder: (_) => ProductFiltersPage(initial: filters)));
        if (result != null && mounted) { filters = result; refresh(); }
      },
    ),
    SizedBox(
      height: 44,
      child: ListView(scrollDirection: Axis.horizontal, children: market.categoryNames.map((c) => Padding(
        padding: const EdgeInsets.only(right: 8),
        child: ChoiceChip(label: Text(c), selected: category == c, onSelected: (_) { category = c; refresh(); }),
      )).toList()),
    ),
    const SizedBox(height: 14),
    Text('${items.length} sản phẩm đang bán', style: const TextStyle(fontSize: 17, fontWeight: FontWeight.bold)),
    const SizedBox(height: 10),
    if (items.isEmpty) const EmptyState(icon: Icons.search_off, text: 'Không tìm thấy sản phẩm phù hợp'),
    ...items.map((p) => ListingCard(listing: p, onOpen: () async {
      await Navigator.push(context, MaterialPageRoute(builder: (_) => ListingDetail(id: p.id)));
      refresh();
    })),
  ]);
}

class ListingCard extends StatelessWidget {
  const ListingCard({super.key, required this.listing, required this.onOpen});
  final Listing listing;
  final VoidCallback onOpen;
  @override
  Widget build(BuildContext context) => Card(
    margin: const EdgeInsets.only(bottom: 12),
    clipBehavior: Clip.antiAlias,
    child: InkWell(
      onTap: onOpen,
      child: Row(children: [
        listingImage(listing),
        Expanded(
          child: Padding(
            padding: const EdgeInsets.all(12),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(listing.title, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15)),
              const SizedBox(height: 6),
              Text(money(listing.price), style: const TextStyle(color: Color(0xFF176B5B), fontWeight: FontWeight.bold, fontSize: 17)),
              const SizedBox(height: 7),
              Text('${listing.condition} · ${listing.category}', style: const TextStyle(fontSize: 12)),
              if (listing.sellerId == market.currentUserId)
                Text(listing.moderationStatus == 'pending' ? 'Chờ duyệt' : listing.moderationStatus == 'rejected' ? 'Bị từ chối' : listing.status, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold)),
              const SizedBox(height: 4),
              Row(children: [
                const Icon(Icons.location_on_outlined, size: 13),
                Expanded(child: Text(listing.location, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 12))),
              ]),
            ]),
          ),
        ),
      ]),
    ),
  );
}

class ListingDetail extends StatefulWidget {
  const ListingDetail({super.key, required this.id});
  final String id;
  @override
  State<ListingDetail> createState() => _ListingDetailState();
}

class _ListingDetailState extends State<ListingDetail> {
  Listing? listing;
  String? loadError;
  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final result = await market.listing(widget.id);
      if (mounted) setState(() { listing = result; loadError = null; });
    } catch (e) { if (mounted) setState(() { listing = null; loadError = e.toString(); }); }
  }

  @override
  Widget build(BuildContext context) {
    final p = listing;
    return Scaffold(
      appBar: AppBar(title: const Text('Chi tiết sản phẩm')),
      body: p == null
          ? loadError == null ? const Center(child: CircularProgressIndicator())
            : Center(child: Column(mainAxisSize: MainAxisSize.min, children: [Text(loadError!), TextButton(onPressed: _load, child: const Text('Thử lại'))]))
          : ListView(padding: const EdgeInsets.all(18), children: [
              ClipRRect(borderRadius: BorderRadius.circular(18), child: listingImage(p, height: 220, width: double.infinity)),
              const SizedBox(height: 18),
              Text(p.title, style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.bold)),
              const SizedBox(height: 8),
              Text(money(p.price), style: const TextStyle(fontSize: 25, fontWeight: FontWeight.w800, color: Color(0xFF176B5B))),
              const SizedBox(height: 8),
              Wrap(spacing: 8, children: [
                Chip(label: Text(p.category)),
                Chip(label: Text(p.condition)),
                Chip(label: Text(p.status)),
                if (p.sellerVerified) const Chip(label: Text('Đã xác minh')),
              ]),
              const Divider(height: 28),
              const Text('Mô tả', style: TextStyle(fontSize: 17, fontWeight: FontWeight.bold)),
              const SizedBox(height: 8),
              Text(p.description),
              if (p.moderationStatus != 'approved')
                Padding(padding: const EdgeInsets.symmetric(vertical: 12), child: Text(p.moderationStatus == 'pending' ? 'Tin đang chờ quản trị viên duyệt' : 'Tin chưa được duyệt: ${p.moderationReason}', style: const TextStyle(color: Colors.deepOrange))),
              const SizedBox(height: 15),
              ListTile(
                contentPadding: EdgeInsets.zero,
                leading: const CircleAvatar(child: Icon(Icons.person)),
                title: Text(p.sellerName),
                subtitle: Text(p.sellerUniversity?.isNotEmpty == true ? p.sellerUniversity! : p.location),
              ),
              OutlinedButton.icon(
                icon: const Icon(Icons.handshake_outlined), label: Text(market.currentUserId == p.sellerId ? 'Xem đề nghị giá' : 'Thương lượng giá'),
                onPressed: () async {
                  if (!await ensureVerified(context) || !context.mounted) return;
                  Navigator.push(context, MaterialPageRoute(builder: (_) => OffersPage(listing: p)));
                },
              ),
              if (market.currentUserId == p.sellerId) ...[
                OutlinedButton.icon(
                  onPressed: () async {
                    await Navigator.push(context, MaterialPageRoute(builder: (_) => ListingEditor(editing: p)));
                    _load();
                  },
                  icon: const Icon(Icons.edit),
                  label: const Text('Sửa tin đăng'),
                ),
                if (p.moderationStatus == 'approved') OutlinedButton.icon(
                  onPressed: () async {
                    await market.setListingStatus(p.id, p.status == 'Đã ẩn' ? 'Đang bán' : 'Đã ẩn');
                    _load();
                  },
                  icon: const Icon(Icons.visibility_off_outlined),
                  label: Text(p.status == 'Đã ẩn' ? 'Hiện tin' : 'Ẩn tin'),
                ),
              ] else if (p.status == 'Đang bán') ...[
                FilledButton.icon(
                  onPressed: () async {
                    if (!await ensureVerified(context) || !context.mounted) return;
                    await Navigator.push(context, MaterialPageRoute(builder: (_) => CheckoutPage(listing: p)));
                  },
                  icon: const Icon(Icons.shopping_bag_outlined),
                  label: const Text('Đặt mua'),
                ),
                OutlinedButton.icon(
                  onPressed: () async {
                    if (!await ensureLogin(context) || !context.mounted) return;
                    Navigator.push(context, MaterialPageRoute(builder: (_) => ChatPage(listingId: p.id, listingTitle: p.title, otherId: p.sellerId)));
                  },
                  icon: const Icon(Icons.chat_outlined),
                  label: const Text('Nhắn tin người bán'),
                ),
                OutlinedButton.icon(
                  onPressed: () async {
                    if (!await ensureLogin(context)) return;
                    await market.toggleFavorite(p.id, currentValue: p.favorite);
                    _load();
                  },
                  icon: Icon(p.favorite ? Icons.favorite : Icons.favorite_border),
                  label: Text(p.favorite ? 'Bỏ yêu thích' : 'Yêu thích'),
                ),
                TextButton(
                  onPressed: () async {
                    if (!await ensureLogin(context) || !context.mounted) return;
                    final reason = await _prompt(context, 'Lý do báo cáo');
                    if (reason == null || reason.length < 8) return;
                    try {
                      await market.report(p.id, reason);
                      if (context.mounted) notice(context, 'Đã gửi báo cáo');
                    } on ApiException catch (e) {
                      if (context.mounted) notice(context, e.message);
                    }
                  },
                  child: const Text('Báo cáo tin'),
                ),
              ],
            ]),
    );
  }
}

Future<String?> _prompt(BuildContext context, String title) async {
  final c = TextEditingController();
  return showDialog<String>(
    context: context,
    builder: (ctx) => AlertDialog(
      title: Text(title),
      content: TextField(controller: c, maxLines: 3),
      actions: [
        TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Hủy')),
        FilledButton(onPressed: () => Navigator.pop(ctx, c.text.trim()), child: const Text('Gửi')),
      ],
    ),
  );
}

class LoginPage extends StatefulWidget {
  const LoginPage({super.key});
  @override
  State<LoginPage> createState() => _LoginPageState();
}

class _LoginPageState extends State<LoginPage> {
  final email = TextEditingController(text: 'an@student.edu.vn');
  final password = TextEditingController(text: 'Student123!');
  bool loading = false;
  @override
  void dispose() {
    email.dispose();
    password.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Đăng nhập')),
    body: ListView(padding: const EdgeInsets.all(22), children: [
      const Icon(Icons.school, size: 76, color: Color(0xFF176B5B)),
      const SizedBox(height: 14),
      const Text('Chào mừng đến Chợ Sinh Viên', textAlign: TextAlign.center, style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold)),
      const SizedBox(height: 10),
      const Text('Đăng nhập bằng email và mật khẩu. Tài khoản demo: an@student.edu.vn / Student123!', textAlign: TextAlign.center),
      const SizedBox(height: 24),
      TextField(controller: email, decoration: const InputDecoration(labelText: 'Email')),
      const SizedBox(height: 12),
      TextField(controller: password, obscureText: true, decoration: const InputDecoration(labelText: 'Mật khẩu')),
      const SizedBox(height: 14),
      FilledButton(
        onPressed: loading
            ? null
            : () async {
                setState(() => loading = true);
                try {
                  await market.login(email.text, password.text);
                  if (context.mounted) Navigator.pop(context);
                } on ApiException catch (e) {
                  if (context.mounted) notice(context, e.message);
                } finally {
                  if (mounted) setState(() => loading = false);
                }
              },
        child: const Text('Đăng nhập'),
      ),
      TextButton(
        onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const RegisterPage())),
        child: const Text('Chưa có tài khoản? Đăng ký'),
      ),
    ]),
  );
}

class RegisterPage extends StatefulWidget {
  const RegisterPage({super.key});
  @override
  State<RegisterPage> createState() => _RegisterPageState();
}

class _RegisterPageState extends State<RegisterPage> {
  final name = TextEditingController();
  final email = TextEditingController();
  final password = TextEditingController();
  final studentId = TextEditingController();
  final university = TextEditingController();
  @override
  void dispose() {
    name.dispose();
    email.dispose();
    password.dispose();
    studentId.dispose();
    university.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Đăng ký')),
    body: ListView(padding: const EdgeInsets.all(16), children: [
      const Text('Email .edu.vn được đánh dấu là email sinh viên. Sau đăng ký bạn sẽ nhận mã xác minh (demo hiện trên app).'),
      const SizedBox(height: 12),
      TextField(controller: name, decoration: const InputDecoration(labelText: 'Họ tên')),
      const SizedBox(height: 12),
      TextField(controller: email, decoration: const InputDecoration(labelText: 'Email')),
      const SizedBox(height: 12),
      TextField(controller: password, obscureText: true, decoration: const InputDecoration(labelText: 'Mật khẩu')),
      const SizedBox(height: 12),
      TextField(controller: studentId, decoration: const InputDecoration(labelText: 'Mã sinh viên')),
      const SizedBox(height: 12),
      TextField(controller: university, decoration: const InputDecoration(labelText: 'Trường đại học')),
      const SizedBox(height: 16),
      FilledButton(
        onPressed: () async {
          try {
            final code = await market.register(
              email: email.text,
              password: password.text,
              name: name.text,
              studentId: studentId.text,
              university: university.text,
            );
            if (!context.mounted) return;
            notice(context, 'Mã xác minh: $code');
            await Navigator.pushReplacement(context, MaterialPageRoute(builder: (_) => VerifyPage(codeHint: code)));
            if (context.mounted) Navigator.pop(context);
          } on ApiException catch (e) {
            if (context.mounted) notice(context, e.message);
          }
        },
        child: const Text('Tạo tài khoản'),
      ),
    ]),
  );
}

class VerifyPage extends StatefulWidget {
  const VerifyPage({super.key, this.codeHint});
  final String? codeHint;
  @override
  State<VerifyPage> createState() => _VerifyPageState();
}

class _VerifyPageState extends State<VerifyPage> {
  final code = TextEditingController();
  @override
  void initState() {
    super.initState();
    if (widget.codeHint != null) code.text = widget.codeHint!;
  }

  @override
  void dispose() {
    code.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Xác minh sinh viên')),
    body: ListView(padding: const EdgeInsets.all(16), children: [
      Text(widget.codeHint != null ? 'Mã demo: ${widget.codeHint}' : 'Nhập mã 6 số. Admin cũng có thể duyệt tài khoản.'),
      const SizedBox(height: 12),
      TextField(controller: code, decoration: const InputDecoration(labelText: 'Mã xác minh')),
      const SizedBox(height: 16),
      FilledButton(
        onPressed: () async {
          try {
            await market.verify(code.text);
            if (context.mounted) {
              notice(context, 'Xác minh thành công');
              Navigator.pop(context);
            }
          } on ApiException catch (e) {
            if (context.mounted) notice(context, e.message);
          }
        },
        child: const Text('Xác minh'),
      ),
      TextButton(
        onPressed: () async {
          try {
            final next = await market.resendCode();
            if (context.mounted) notice(context, 'Mã mới: $next');
          } on ApiException catch (e) {
            if (context.mounted) notice(context, e.message);
          }
        },
        child: const Text('Gửi lại mã'),
      ),
    ]),
  );
}

class ListingEditor extends StatefulWidget {
  const ListingEditor({super.key, this.editing});
  final Listing? editing;
  @override
  State<ListingEditor> createState() => _ListingEditorState();
}

class _ListingEditorState extends State<ListingEditor> {
  final form = GlobalKey<FormState>();
  late final title = TextEditingController(text: widget.editing?.title ?? '');
  late final description = TextEditingController(text: widget.editing?.description ?? '');
  late final price = TextEditingController(text: widget.editing?.price.toString() ?? '');
  late final location = TextEditingController(text: widget.editing?.location ?? '');
  late String category = widget.editing?.category ?? market.activeCategoryNames.first;
  late String condition = widget.editing?.condition ?? 'Tốt';
  XFile? image;
  bool aiLoading = false;
  String aiMessage = '';
  Future<void> suggestWithAI() async {
    setState(() => aiLoading = true);
    try {
      final config = await market.api.get('/api/ai/status');
      if (!mounted) return;
      if (config['sendsExternally'] == true) {
        final consent = await showDialog<bool>(context: context, builder: (context) => AlertDialog(
          title: const Text('Gửi nội dung tới dịch vụ AI?'),
          content: const Text('Tên và mô tả sản phẩm sẽ được gửi tới OpenAI để gợi ý danh mục. Không gửi thông tin riêng tư. Bạn có thể tự chọn danh mục.'),
          actions: [TextButton(onPressed: () => Navigator.pop(context, false), child: const Text('Tự chọn')), FilledButton(onPressed: () => Navigator.pop(context, true), child: const Text('Đồng ý gửi'))],
        ));
        if (consent != true) return;
      }
      final result = await market.api.post('/api/ai/suggest-category', {'title': title.text, 'description': description.text});
      if (!mounted) return;
      final suggestions = result['suggestions'] as List;
      if (result['abstained'] == true || suggestions.isEmpty) {
        setState(() => aiMessage = result['reason'] as String); return;
      }
      final selected = await showDialog<String>(context: context, builder: (context) => SimpleDialog(
        title: const Text('AI gợi ý từ nội dung tin'),
        children: [
          const Padding(padding: EdgeInsets.all(16), child: Text('Bạn chọn danh mục phù hợp. Điểm AI không bảo đảm kết quả đúng.')),
          for (final suggestion in suggestions) SimpleDialogOption(onPressed: () => Navigator.pop(context, suggestion['category'] as String), child: Text(suggestion['category'] as String)),
        ],
      ));
      if (selected != null && mounted) setState(() { category = selected; aiMessage = 'Đã chọn theo gợi ý AI. Bạn có thể đổi lại.'; });
    } catch (_) { if (mounted) setState(() => aiMessage = 'Chưa kết nối được AI. Bạn vẫn có thể tự chọn danh mục.'); }
    finally { if (mounted) setState(() => aiLoading = false); }
  }
  @override
  void dispose() {
    title.dispose();
    description.dispose();
    price.dispose();
    location.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: Text(widget.editing == null ? 'Đăng bán sản phẩm' : 'Chỉnh sửa tin')),
    body: Form(
      key: form,
      child: ListView(padding: const EdgeInsets.all(16), children: [
        TextFormField(controller: title, decoration: const InputDecoration(labelText: 'Tên sản phẩm *'), validator: (v) => (v == null || v.trim().length < 4) ? 'Nhập ít nhất 4 ký tự' : null),
        const SizedBox(height: 12),
        TextFormField(controller: price, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Giá bán (VNĐ) *'), validator: (v) {
          final n = int.tryParse(v ?? '');
          return n == null || n <= 0 ? 'Nhập giá hợp lệ' : null;
        }),
        const SizedBox(height: 12),
        DropdownButtonFormField<String>(
          key: ValueKey('category-$category'),
          initialValue: category,
          isExpanded: true,
          decoration: const InputDecoration(labelText: 'Danh mục'),
          items: {...market.activeCategoryNames, category}.map((e) => DropdownMenuItem(value: e, child: Text(market.activeCategoryNames.contains(e) ? e : '$e (đã ngừng sử dụng)'))).toList(),
          validator: (v) => market.activeCategoryNames.contains(v) ? null : 'Chọn danh mục đang hoạt động',
          onChanged: (v) => setState(() => category = v!),
        ),
        const SizedBox(height: 12),
        DropdownButtonFormField<String>(
          initialValue: condition,
          decoration: const InputDecoration(labelText: 'Tình trạng'),
          items: conditions.map((e) => DropdownMenuItem(value: e, child: Text(e))).toList(),
          onChanged: (v) => setState(() => condition = v!),
        ),
        const SizedBox(height: 12),
        TextFormField(controller: location, decoration: const InputDecoration(labelText: 'Khu vực giao dịch *'), validator: (v) => v == null || v.trim().isEmpty ? 'Nhập khu vực' : null),
        const SizedBox(height: 12),
        TextFormField(controller: description, maxLines: 5, decoration: const InputDecoration(labelText: 'Mô tả chi tiết *'), validator: (v) => v == null || v.trim().length < 10 ? 'Nhập ít nhất 10 ký tự' : null),
        TextButton.icon(onPressed: aiLoading ? null : suggestWithAI, icon: const Icon(Icons.auto_awesome), label: Text(aiLoading ? 'AI đang phân loại...' : 'AI gợi ý danh mục từ nội dung')),
        if (aiMessage.isNotEmpty) Text(aiMessage),
        const SizedBox(height: 12),
        OutlinedButton.icon(
          onPressed: () async {
            final picked = await ImagePicker().pickImage(source: ImageSource.gallery, imageQuality: 85);
            if (picked != null) setState(() => image = picked);
          },
          icon: const Icon(Icons.photo),
          label: Text(image == null ? 'Chọn ảnh sản phẩm' : 'Đã chọn: ${image!.name}'),
        ),
        const SizedBox(height: 20),
        FilledButton.icon(
          onPressed: () async {
            if (!form.currentState!.validate()) return;
            try {
              await market.saveListing(
                id: widget.editing?.id,
                title: title.text.trim(),
                description: description.text.trim(),
                price: price.text,
                category: category,
                condition: condition,
                location: location.text.trim(),
                image: image,
              );
              if (context.mounted) {
                notice(context, 'Đã gửi tin để quản trị viên duyệt');
                Navigator.pop(context);
              }
            } on ApiException catch (e) {
              if (context.mounted) notice(context, e.message);
            }
          },
          icon: const Icon(Icons.check),
          label: const Text('Gửi tin để duyệt'),
        ),
      ]),
    ),
  );
}

class CheckoutPage extends StatefulWidget {
  const CheckoutPage({super.key, required this.listing, this.offerId, this.agreedPrice});
  final Listing listing;
  final String? offerId;
  final int? agreedPrice;
  @override
  State<CheckoutPage> createState() => _CheckoutPageState();
}

class _CheckoutPageState extends State<CheckoutPage> {
  final address = TextEditingController();
  bool loading = false;
  @override
  void dispose() {
    address.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Xác nhận đặt mua')),
    body: ListView(padding: const EdgeInsets.all(18), children: [
      ListTile(title: Text(widget.listing.title), subtitle: Text('Người bán: ${widget.listing.sellerName}'), trailing: Text(money(widget.agreedPrice ?? widget.listing.price), style: const TextStyle(fontWeight: FontWeight.bold))),
      if (widget.offerId != null) const Text('Áp dụng giá đã thương lượng'),
      const SizedBox(height: 16),
      TextField(controller: address, maxLines: 2, decoration: const InputDecoration(labelText: 'Địa điểm hẹn giao dịch')),
      const SizedBox(height: 12),
      const Text('Hình thức: Thanh toán trực tiếp khi nhận hàng.'),
      const SizedBox(height: 18),
      FilledButton(
        onPressed: loading
            ? null
            : () async {
                setState(() => loading = true);
                try {
                  await market.placeOrder(widget.listing.id, address.text.trim(), offerId: widget.offerId);
                  if (context.mounted) {
                    Navigator.pop(context);
                    notice(context, 'Đặt mua thành công!');
                  }
                } on ApiException catch (e) {
                  if (context.mounted) notice(context, e.message);
                } finally {
                  if (mounted) setState(() => loading = false);
                }
              },
        child: const Text('Xác nhận đặt mua'),
      ),
    ]),
  );
}

class ChatsPage extends StatelessWidget {
  const ChatsPage({super.key});
  @override
  Widget build(BuildContext context) {
    if (!market.signedIn) return const EmptyState(icon: Icons.chat_outlined, text: 'Đăng nhập để xem tin nhắn');
    return FutureBuilder(
      future: market.chats(),
      builder: (context, snap) {
        if (!snap.hasData) return const Center(child: CircularProgressIndicator());
        final chats = snap.data!;
        if (chats.isEmpty) return const EmptyState(icon: Icons.chat_outlined, text: 'Chưa có cuộc trò chuyện nào');
        return ListView(
          children: chats
              .map((c) => ListTile(
                    leading: const CircleAvatar(child: Icon(Icons.chat_outlined)),
                    title: Text(c.listingTitle),
                    subtitle: Text('${c.otherName}: ${c.lastText}', maxLines: 1, overflow: TextOverflow.ellipsis),
                    onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => ChatPage(listingId: c.listingId, listingTitle: c.listingTitle, otherId: c.otherId))),
                  ))
              .toList(),
        );
      },
    );
  }
}

class ChatPage extends StatefulWidget {
  const ChatPage({super.key, required this.listingId, required this.listingTitle, required this.otherId});
  final String listingId, listingTitle, otherId;
  @override
  State<ChatPage> createState() => _ChatPageState();
}

class _ChatPageState extends State<ChatPage> {
  final text = TextEditingController();
  List<ChatMessage> ms = [];
  @override
  void initState() {
    super.initState();
    _load();
    market.addListener(_load);
  }

  Future<void> _load() async {
    ms = await market.messages(widget.listingId, widget.otherId);
    if (mounted) setState(() {});
  }

  @override
  void dispose() {
    market.removeListener(_load);
    text.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: Text(widget.listingTitle, maxLines: 1, overflow: TextOverflow.ellipsis)),
    body: Column(children: [
      Expanded(
        child: ms.isEmpty
            ? const EmptyState(icon: Icons.forum_outlined, text: 'Hãy gửi tin nhắn đầu tiên')
            : ListView(
                padding: const EdgeInsets.all(16),
                children: ms.map((m) {
                  final mine = m.senderId == market.currentUserId;
                  return Align(
                    alignment: mine ? Alignment.centerRight : Alignment.centerLeft,
                    child: Container(
                      margin: const EdgeInsets.only(bottom: 8),
                      padding: const EdgeInsets.all(12),
                      constraints: const BoxConstraints(maxWidth: 280),
                      decoration: BoxDecoration(color: mine ? const Color(0xFFCAE7DC) : Colors.white, borderRadius: BorderRadius.circular(14)),
                      child: Text(m.text),
                    ),
                  );
                }).toList(),
              ),
      ),
      SafeArea(
        top: false,
        child: Padding(
          padding: const EdgeInsets.fromLTRB(12, 8, 12, 8),
          child: Row(children: [
            Expanded(child: TextField(controller: text, decoration: const InputDecoration(hintText: 'Nhập tin nhắn...', isDense: true))),
            IconButton(
              onPressed: () async {
                final value = text.text.trim();
                if (value.isEmpty) return;
                text.clear();
                await market.sendMessage(widget.listingId, widget.otherId, value);
              },
              icon: const Icon(Icons.send, color: Color(0xFF176B5B)),
            ),
          ]),
        ),
      ),
    ]),
  );
}

class OrdersPage extends StatelessWidget {
  const OrdersPage({super.key, this.orderId});
  final String? orderId;
  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Đơn hàng của tôi')),
    body: !market.signedIn
        ? const EmptyState(icon: Icons.lock_outline, text: 'Đăng nhập để xem đơn hàng')
        : AnimatedBuilder(
            animation: market,
            builder: (context, _) => FutureBuilder(
              future: market.orders(),
              builder: (context, snap) {
                if (!snap.hasData) return const Center(child: CircularProgressIndicator());
                final os = orderId == null ? snap.data! : snap.data!.where((order) => order.id == orderId).toList();
                if (os.isEmpty) return const EmptyState(icon: Icons.receipt_long_outlined, text: 'Chưa có đơn hàng');
                return ListView(
                  padding: const EdgeInsets.all(12),
                  children: os.map((o) {
                    final seller = o.sellerId == market.currentUserId;
                    return Card(
                      child: Padding(
                        padding: const EdgeInsets.all(14),
                        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                          Text(seller ? 'ĐƠN BÁN' : 'ĐƠN MUA', style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: Color(0xFF176B5B))),
                          const SizedBox(height: 7),
                          Text(o.title, style: const TextStyle(fontSize: 17, fontWeight: FontWeight.bold)),
                          const SizedBox(height: 5),
                          Text(money(o.price)),
                          Text('Địa điểm: ${o.address}'),
                          const SizedBox(height: 7),
                          Chip(label: Text(o.status)),
                          if (!seller && o.status == 'Hoàn thành')
                            o.reviewed
                                ? const Text('Đã đánh giá giao dịch')
                                : TextButton.icon(
                                    icon: const Icon(Icons.star_outline),
                                    label: const Text('Đánh giá giao dịch'),
                                    onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => ReviewPage(orderId: o.id))),
                                  ),
                          TextButton(onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => SellerReviewsPage(sellerId: o.sellerId))), child: const Text('Xem đánh giá người bán')),
                          if (seller && o.status == 'Chờ xác nhận')
                            Row(children: [
                              TextButton(onPressed: () => market.updateOrder(o.id, 'Đã từ chối'), child: const Text('Từ chối')),
                              FilledButton(onPressed: () => market.updateOrder(o.id, 'Đã xác nhận'), child: const Text('Xác nhận')),
                            ]),
                          if (seller && o.status == 'Đã xác nhận')
                            FilledButton.tonal(onPressed: () => market.updateOrder(o.id, 'Chờ người mua nhận'), child: const Text('Đã giao sản phẩm')),
                          if (!seller && o.status == 'Chờ người mua nhận')
                            FilledButton(onPressed: () => market.updateOrder(o.id, 'Hoàn thành'), child: const Text('Đã nhận hàng')),
                          if (!seller && ['Chờ xác nhận', 'Đã xác nhận'].contains(o.status))
                            TextButton(onPressed: () => market.updateOrder(o.id, 'Đã hủy'), child: const Text('Hủy đơn')),
                        ]),
                      ),
                    );
                  }).toList(),
                );
              },
            ),
          ),
  );
}

class ProfilePage extends StatelessWidget {
  const ProfilePage({super.key});
  @override
  Widget build(BuildContext context) => AnimatedBuilder(
    animation: market,
    builder: (context, _) => ListView(padding: const EdgeInsets.all(18), children: [
      CircleAvatar(radius: 38, backgroundColor: const Color(0xFFDDEFE8), child: Icon(market.isAdmin ? Icons.admin_panel_settings : Icons.person, size: 40)),
      const SizedBox(height: 10),
      Center(child: Text(market.signedIn ? market.currentName : 'Khách', style: const TextStyle(fontSize: 23, fontWeight: FontWeight.bold))),
      const SizedBox(height: 6),
      Center(child: Text(market.user == null ? 'Chợ đồ cũ cho sinh viên' : (market.user!.verified ? market.user!.email : 'Chưa xác minh sinh viên'))),
      const SizedBox(height: 22),
      if (market.signedIn) ...[
        Card(child: ListTile(leading: const Icon(Icons.notifications_outlined), title: const Text('Thông báo'), trailing: const Icon(Icons.chevron_right), onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const NotificationsPage())))),
        Card(child: ListTile(leading: const Icon(Icons.handshake_outlined), title: const Text('Đề nghị giá của tôi'), trailing: const Icon(Icons.chevron_right), onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const OffersPage())))),
        Card(child: ListTile(leading: const Icon(Icons.edit_outlined), title: const Text('Chỉnh sửa hồ sơ'), trailing: const Icon(Icons.chevron_right), onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const AccountEditorPage())))),
        Card(child: ListTile(leading: const Icon(Icons.lock_outline), title: const Text('Đổi mật khẩu'), trailing: const Icon(Icons.chevron_right), onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const AccountEditorPage(passwordMode: true))))),
        if (!market.user!.verified && !market.isAdmin)
          Card(child: ListTile(leading: const Icon(Icons.verified_user_outlined), title: const Text('Xác minh sinh viên'), trailing: const Icon(Icons.chevron_right), onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const VerifyPage())))),
        Card(child: ListTile(leading: const Icon(Icons.receipt_long), title: const Text('Đơn mua và đơn bán'), trailing: const Icon(Icons.chevron_right), onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const OrdersPage())))),
        if (market.isAdmin)
          Card(child: ListTile(leading: const Icon(Icons.admin_panel_settings_outlined), title: const Text('Quản trị hệ thống'), trailing: const Icon(Icons.chevron_right), onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const AdminPage())))),
        Card(child: ListTile(leading: const Icon(Icons.logout), title: const Text('Đăng xuất'), onTap: () => market.logout())),
      ] else
        FilledButton.icon(onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const LoginPage())), icon: const Icon(Icons.login), label: const Text('Đăng nhập / đăng ký')),
      const SizedBox(height: 20),
      Card(child: ListTile(leading: const Icon(Icons.help_outline), title: const Text('Trung tâm hỗ trợ'), trailing: const Icon(Icons.chevron_right), onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => SupportPage(store: market))))),
      const Text('Ứng dụng kết nối backend SQLite, xác thực JWT, chat Socket.io và tải ảnh sản phẩm.', style: TextStyle(color: Colors.black54, fontSize: 12)),
    ]),
  );
}

class ListingModerationPage extends StatefulWidget {
  const ListingModerationPage({super.key, required this.listing});
  final Listing listing;
  @override
  State<ListingModerationPage> createState() => _ListingModerationPageState();
}

class _ListingModerationPageState extends State<ListingModerationPage> {
  final reason = TextEditingController();
  List<dynamic> logs = [];
  bool busy = false, loading = true;
  String? error;
  late Listing listing;
  @override
  void initState() { super.initState(); listing = widget.listing; load(); }
  @override
  void dispose() { reason.dispose(); super.dispose(); }
  Future<void> load() async {
    try {
      final current = await market.listing(widget.listing.id);
      final result = await market.api.get('/api/admin/listings/${widget.listing.id}/moderation');
      if (mounted) setState(() { listing = current; logs = result['logs'] as List; error = null; loading = false; });
    } catch (e) { if (mounted) setState(() { error = e.toString(); loading = false; }); }
  }
  Future<void> moderate(String action) async {
    if (busy) return;
    if (action == 'reject' && reason.text.trim().length < 8) { notice(context, 'Nhập lý do từ chối ít nhất 8 ký tự'); return; }
    setState(() => busy = true);
    try {
      if (action == 'remove') { await market.adminHide(listing.id); }
      else { await market.api.post('/api/admin/listings/${listing.id}/moderation', {'action': action, 'reason': reason.text.trim()}); }
      if (mounted) { notice(context, 'Đã cập nhật kiểm duyệt và thông báo người bán'); Navigator.pop(context); }
    } catch (e) { if (mounted) notice(context, e.toString()); }
    finally { if (mounted) setState(() => busy = false); }
  }
  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Kiểm duyệt tin đăng')),
    body: loading ? const Center(child: CircularProgressIndicator())
      : error != null ? Center(child: Column(mainAxisSize: MainAxisSize.min, children: [Text(error!), TextButton(onPressed: load, child: const Text('Thử lại'))]))
      : ListView(padding: const EdgeInsets.all(18), children: [
        listingImage(listing, height: 240, width: double.infinity),
        const SizedBox(height: 16), Text(listing.title, style: Theme.of(context).textTheme.titleLarge),
        Text('${money(listing.price)} · ${listing.category} · ${listing.condition}'),
        Text('Người bán: ${listing.sellerName}\nKhu vực: ${listing.location}\nTrạng thái: ${listing.status}'),
        const SizedBox(height: 12), Text(listing.description),
        if (listing.moderationReason.isNotEmpty) Padding(padding: const EdgeInsets.symmetric(vertical: 12), child: Text('Lý do: ${listing.moderationReason}')),
        if (listing.moderationStatus == 'pending') ...[
          const SizedBox(height: 20),
          TextField(controller: reason, maxLength: 1000, maxLines: 3, decoration: const InputDecoration(labelText: 'Ghi chú / lý do từ chối', helperText: 'Bắt buộc ít nhất 8 ký tự khi từ chối')),
          Wrap(spacing: 10, children: [
            FilledButton(onPressed: busy ? null : () => moderate('approve'), child: const Text('Duyệt tin')),
            OutlinedButton(onPressed: busy ? null : () => moderate('reject'), child: const Text('Từ chối')),
          ]),
        ],
        const SizedBox(height: 12),
        TextButton(onPressed: busy ? null : () => moderate('remove'), child: const Text('Ẩn tin vi phạm')),
        const Divider(height: 32), const Text('Lịch sử kiểm duyệt', style: TextStyle(fontWeight: FontWeight.bold)),
        if (logs.isEmpty) const Text('Chưa có lịch sử kiểm duyệt'),
        ...logs.map((log) => ListTile(contentPadding: EdgeInsets.zero,
          title: Text('${log['adminName']} · ${{'approve': 'Duyệt', 'reject': 'Từ chối', 'remove': 'Ẩn tin'}[log['action']] ?? log['action']}'),
          subtitle: Text('${log['reason']}\n${DateTime.parse(log['createdAt'] as String).toLocal().toString().substring(0, 16)}'))),
      ]),
  );
}

class NotificationTile extends StatelessWidget {
  const NotificationTile({super.key, required this.notification, required this.onTap});
  final MarketNotification notification;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Card(
    color: notification.read ? null : const Color(0xFFE5F3ED),
    child: ListTile(
      leading: Icon(notification.read ? Icons.notifications_none : Icons.notifications_active_outlined),
      title: Text(notification.title, style: TextStyle(fontWeight: notification.read ? FontWeight.normal : FontWeight.bold)),
      subtitle: Text('${notification.body}\n${notification.createdAt.toLocal().toString().substring(0, 16)}', maxLines: 4, overflow: TextOverflow.ellipsis),
      isThreeLine: true, onTap: onTap,
    ),
  );
}

class NotificationsPage extends StatefulWidget {
  const NotificationsPage({super.key});
  @override
  State<NotificationsPage> createState() => _NotificationsPageState();
}

class _NotificationsPageState extends State<NotificationsPage> {
  List<MarketNotification> items = [];
  bool loading = true, loadingMore = false, hasMore = false;
  String? error;
  int revision = 0;
  @override
  void initState() { super.initState(); market.notificationChanges.addListener(onChanged); load(); }
  void onChanged() { load(); }
  @override
  void dispose() { market.notificationChanges.removeListener(onChanged); super.dispose(); }
  Future<void> load({bool more = false}) async {
    if (more && loadingMore) return;
    final current = ++revision;
    if (more) setState(() => loadingMore = true);
    try {
      final result = await market.api.get('/api/notifications?limit=20&offset=${more ? items.length : 0}');
      if (!mounted || current != revision) return;
      final page = (result['notifications'] as List).map((e) => MarketNotification.fromJson(Map<String, dynamic>.from(e as Map))).toList();
      setState(() {
        items = more ? {...{for (final item in items) item.id: item}, ...{for (final item in page) item.id: item}}.values.toList() : page;
        hasMore = result['hasMore'] == true;
        loading = false; loadingMore = false; error = null;
      });
      market.unreadNotifications.value = (result['unreadCount'] as num).toInt();
    } catch (e) {
      if (mounted && current == revision) setState(() { error = e.toString(); loading = false; loadingMore = false; });
    }
  }
  Future<void> open(MarketNotification item) async {
    try {
      await market.api.patch('/api/notifications/${item.id}/read');
      await market.refreshNotificationCount();
      if (!mounted) return;
      await Navigator.push(context, MaterialPageRoute(builder: (_) => NotificationDetailPage(notification: item)));
      await load();
    } catch (e) { if (mounted) notice(context, e.toString()); }
  }
  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Thông báo'), actions: [
      TextButton(onPressed: () async {
        try { await market.api.patch('/api/notifications/read-all'); await load(); }
        catch (e) { if (context.mounted) notice(context, e.toString()); }
      }, child: const Text('Đọc tất cả')),
    ]),
    body: loading ? const Center(child: CircularProgressIndicator())
      : RefreshIndicator(onRefresh: load, child: ListView(padding: const EdgeInsets.all(12), physics: const AlwaysScrollableScrollPhysics(), children: [
        if (error != null) ListTile(title: Text(error!), trailing: TextButton(onPressed: load, child: const Text('Thử lại'))),
        if (items.isEmpty && error == null) const EmptyState(icon: Icons.notifications_none, text: 'Bạn chưa có thông báo'),
        ...items.map((item) => NotificationTile(notification: item, onTap: () => open(item))),
        if (hasMore) TextButton(onPressed: loadingMore ? null : () => load(more: true), child: Text(loadingMore ? 'Đang tải...' : 'Xem thêm')),
      ])),
  );
}

class NotificationDetailPage extends StatelessWidget {
  const NotificationDetailPage({super.key, required this.notification});
  final MarketNotification notification;
  Future<void> openRelated(BuildContext context) async {
    final data = notification.data;
    try {
      if (notification.kind == 'support' && data['ticketId'] != null) {
        await Navigator.push(context, MaterialPageRoute(builder: (_) => SupportTicketPage(store: market, ticketId: data['ticketId'] as String)));
      } else if (notification.kind == 'order' && data['orderId'] != null) {
        await Navigator.push(context, MaterialPageRoute(builder: (_) => OrdersPage(orderId: data['orderId'] as String)));
      } else if (data['listingId'] != null) {
        final listing = await market.listing(data['listingId'] as String);
        if (!context.mounted) return;
        if (notification.kind == 'chat' && data['otherId'] != null) {
          await Navigator.push(context, MaterialPageRoute(builder: (_) => ChatPage(listingId: listing.id, listingTitle: listing.title, otherId: data['otherId'] as String)));
        } else if (notification.kind == 'offer') {
          await Navigator.push(context, MaterialPageRoute(builder: (_) => OffersPage(listing: listing)));
        } else {
          await Navigator.push(context, MaterialPageRoute(builder: (_) => ListingDetail(id: listing.id)));
        }
      }
    } catch (e) { if (context.mounted) notice(context, e.toString()); }
  }
  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Chi tiết thông báo')),
    body: ListView(padding: const EdgeInsets.all(18), children: [
      Text(notification.title, style: Theme.of(context).textTheme.titleLarge),
      const SizedBox(height: 10), Text(notification.createdAt.toLocal().toString().substring(0, 16)),
      const SizedBox(height: 18), Text(notification.body), const SizedBox(height: 24),
      if (notification.data['listingId'] != null || notification.data['orderId'] != null || notification.data['ticketId'] != null)
        FilledButton(onPressed: () => openRelated(context), child: const Text('Mở nội dung liên quan')),
    ]),
  );
}

const offerStatusLabels = {
  'pending': 'Đang chờ', 'accepted': 'Đã chấp nhận', 'rejected': 'Đã từ chối',
  'countered': 'Đã trả giá', 'superseded': 'Đã thay bằng đề nghị mới', 'expired': 'Hết hiệu lực', 'used': 'Đã dùng đặt mua',
};

class OffersPage extends StatefulWidget {
  const OffersPage({super.key, this.listing});
  final Listing? listing;
  @override
  State<OffersPage> createState() => _OffersPageState();
}

class _OffersPageState extends State<OffersPage> {
  final amount = TextEditingController();
  final form = GlobalKey<FormState>();
  List<dynamic> offers = [];
  String? error;
  bool loading = true, busy = false;
  int request = 0;
  @override
  void initState() { super.initState(); market.addListener(load); load(); }
  @override
  void dispose() { market.removeListener(load); amount.dispose(); super.dispose(); }
  Future<void> load() async {
    final version = ++request;
    try {
      final query = widget.listing == null ? '' : '?listingId=${Uri.encodeQueryComponent(widget.listing!.id)}';
      final data = await market.api.get('/api/offers$query');
      if (!mounted || version != request) return;
      setState(() { offers = data['offers'] as List; error = null; loading = false; });
    } catch (e) { if (mounted && version == request) setState(() { error = e.toString(); loading = false; }); }
  }
  String? validateAmount(String? text) {
    final value = int.tryParse((text ?? '').trim());
    return value == null || value <= 0 || value > 1000000000 ? 'Nhập giá từ 1 đến 1 tỷ đồng' : null;
  }
  Future<void> act(Future<void> Function() action) async {
    if (busy) return;
    setState(() => busy = true);
    try { await action(); await load(); }
    catch (e) { if (mounted) notice(context, e.toString()); }
    finally { if (mounted) setState(() => busy = false); }
  }
  Future<void> respond(Map offer, String action) async {
    int? counter;
    if (action == 'counter') {
      final text = await _prompt(context, 'Nhập giá đề nghị mới (đồng)');
      if (text == null || !mounted) return;
      if (validateAmount(text) != null) { notice(context, validateAmount(text)!); return; }
      counter = int.parse(text.trim());
    }
    await act(() async {
      await market.api.post('/api/offers/${offer['id']}/respond', {'action': action, if (counter != null) 'amount': counter});
    });
  }
  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Đề nghị giá'), actions: [IconButton(onPressed: load, icon: const Icon(Icons.refresh))]),
    body: !market.signedIn ? const EmptyState(icon: Icons.lock_outline, text: 'Đăng nhập để thương lượng')
      : loading ? const Center(child: CircularProgressIndicator())
      : error != null ? Center(child: Column(mainAxisSize: MainAxisSize.min, children: [Text(error!), TextButton(onPressed: load, child: const Text('Thử lại'))]))
      : RefreshIndicator(onRefresh: load, child: ListView(padding: const EdgeInsets.all(18), physics: const AlwaysScrollableScrollPhysics(), children: [
        if (widget.listing != null) Text(widget.listing!.title, style: Theme.of(context).textTheme.titleLarge),
        const Padding(padding: EdgeInsets.symmetric(vertical: 12), child: Text('Đề nghị có hiệu lực 48 giờ. Chấp nhận giá chưa giữ hàng; sản phẩm được giữ khi đặt mua thành công.')),
        if (widget.listing != null && widget.listing!.sellerId != market.currentUserId && widget.listing!.status == 'Đang bán')
          Form(key: form, child: Column(children: [
            TextFormField(controller: amount, keyboardType: TextInputType.number, validator: validateAmount, decoration: const InputDecoration(labelText: 'Giá đề nghị (đồng)')),
            const SizedBox(height: 10),
            FilledButton(onPressed: busy ? null : () {
              if (!form.currentState!.validate()) return;
              act(() async {
                await market.api.post('/api/offers', {'listingId': widget.listing!.id, 'amount': int.parse(amount.text.trim())});
                amount.clear();
              });
            }, child: const Text('Gửi đề nghị')),
          ])),
        if (offers.isEmpty) const Padding(padding: EdgeInsets.all(24), child: Text('Chưa có đề nghị giá')),
        ...offers.map((o) => Card(child: Padding(padding: const EdgeInsets.all(14), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text('${o['listingTitle']}', style: const TextStyle(fontWeight: FontWeight.bold)),
          Text(money((o['amount'] as num).toInt()), style: const TextStyle(fontSize: 22, color: Color(0xFF176B5B))),
          Text('${o['buyerName']} ↔ ${o['sellerName']}'),
          Text('${offerStatusLabels[o['status']] ?? o['status']} · ${o['proposerId'] == market.currentUserId ? 'Bạn đề nghị' : 'Đối phương đề nghị'}'),
          Text('Hết hạn: ${DateTime.parse(o['expiresAt'] as String).toLocal().toString().substring(0, 16)}'),
          if (o['status'] == 'pending' && o['proposerId'] != market.currentUserId)
            Wrap(spacing: 8, children: [
              FilledButton(onPressed: busy ? null : () => respond(o as Map, 'accept'), child: const Text('Chấp nhận')),
              TextButton(onPressed: busy ? null : () => respond(o as Map, 'reject'), child: const Text('Từ chối')),
              OutlinedButton(onPressed: busy ? null : () => respond(o as Map, 'counter'), child: const Text('Đề nghị giá khác')),
            ]),
          if (o['status'] == 'accepted' && o['buyerId'] == market.currentUserId)
            FilledButton(onPressed: busy ? null : () async {
              try {
                final listing = await market.listing(o['listingId'] as String);
                if (!context.mounted) return;
                await Navigator.push(context, MaterialPageRoute(builder: (_) => CheckoutPage(listing: listing, offerId: o['id'] as String, agreedPrice: (o['amount'] as num).toInt())));
                await load();
              } catch (e) { if (context.mounted) notice(context, e.toString()); }
            }, child: const Text('Đặt mua với giá này')),
        ])))),
      ])),
  );
}

class AccountEditorPage extends StatefulWidget {
  const AccountEditorPage({super.key, this.passwordMode = false});
  final bool passwordMode;
  @override
  State<AccountEditorPage> createState() => _AccountEditorPageState();
}

class _AccountEditorPageState extends State<AccountEditorPage> {
  final form = GlobalKey<FormState>();
  late final TextEditingController name, studentId, university;
  final currentPassword = TextEditingController();
  final newPassword = TextEditingController();
  final confirmation = TextEditingController();
  bool saving = false;
  @override
  void initState() {
    super.initState();
    name = TextEditingController(text: market.user?.name ?? '');
    studentId = TextEditingController(text: market.user?.studentId ?? '');
    university = TextEditingController(text: market.user?.university ?? '');
  }
  @override
  void dispose() {
    for (final c in [name, studentId, university, currentPassword, newPassword, confirmation]) { c.dispose(); }
    super.dispose();
  }
  Future<void> save() async {
    if (!form.currentState!.validate()) return;
    setState(() => saving = true);
    try {
      if (widget.passwordMode) {
        await market.changePassword(currentPassword.text, newPassword.text);
      } else {
        await market.updateProfile(name.text.trim(), studentId.text.trim(), university.text.trim());
      }
      if (!mounted) return;
      notice(context, widget.passwordMode ? 'Đã đổi mật khẩu. Vui lòng đăng nhập lại' : 'Đã cập nhật hồ sơ');
      Navigator.pop(context);
    } catch (error) {
      if (mounted) notice(context, error.toString());
    } finally { if (mounted) setState(() => saving = false); }
  }
  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: Text(widget.passwordMode ? 'Đổi mật khẩu' : 'Chỉnh sửa hồ sơ')),
    body: Form(key: form, child: ListView(padding: const EdgeInsets.all(18), children: [
      if (widget.passwordMode) ...[
        const Text('Sau khi đổi mật khẩu, bạn cần đăng nhập lại trên các thiết bị.'),
        const SizedBox(height: 16),
        TextFormField(controller: currentPassword, obscureText: true, autofillHints: const [AutofillHints.password],
          decoration: const InputDecoration(labelText: 'Mật khẩu hiện tại'),
          validator: (v) => (v ?? '').isEmpty ? 'Nhập mật khẩu hiện tại' : null),
        const SizedBox(height: 16),
        TextFormField(controller: newPassword, obscureText: true, autofillHints: const [AutofillHints.newPassword],
          decoration: const InputDecoration(labelText: 'Mật khẩu mới'),
          validator: (v) {
            if ((v ?? '').length < 8 || v!.length > 128) return 'Mật khẩu mới cần 8–128 ký tự';
            return v == currentPassword.text ? 'Mật khẩu mới phải khác mật khẩu hiện tại' : null;
          }),
        const SizedBox(height: 16),
        TextFormField(controller: confirmation, obscureText: true, autofillHints: const [AutofillHints.newPassword],
          decoration: const InputDecoration(labelText: 'Nhập lại mật khẩu mới'),
          validator: (v) => v != newPassword.text ? 'Mật khẩu nhập lại chưa khớp' : null),
      ] else ...[
        Text(market.user?.email ?? ''),
        const SizedBox(height: 16),
        TextFormField(controller: name, maxLength: 100, decoration: const InputDecoration(labelText: 'Họ tên'),
          validator: (v) => (v ?? '').trim().length < 2 ? 'Họ tên cần ít nhất 2 ký tự' : null),
        const SizedBox(height: 16),
        TextFormField(controller: studentId, maxLength: 50, decoration: const InputDecoration(labelText: 'Mã sinh viên')),
        const SizedBox(height: 16),
        TextFormField(controller: university, maxLength: 200, decoration: const InputDecoration(labelText: 'Trường học')),
      ],
      const SizedBox(height: 22),
      FilledButton(onPressed: saving ? null : save, child: Text(saving ? 'Đang lưu...' : widget.passwordMode ? 'Đổi mật khẩu' : 'Lưu hồ sơ')),
    ])),
  );
}

class AdminPage extends StatefulWidget {
  const AdminPage({super.key});
  @override
  State<AdminPage> createState() => _AdminPageState();
}

class _AdminPageState extends State<AdminPage> {
  int tab = 0;
  bool pendingOnly = true;
  Map<String, dynamic> stats = {};
  List<AppUser> users = [];
  List<Listing> listings = [];
  List<MarketOrder> orders = [];
  List<Map<String, dynamic>> reports = [];
  List<dynamic> reviews = [];

  Future<void> load() async {
    stats = await market.adminStats();
    users = await market.adminUsers();
    listings = await market.adminListings();
    orders = await market.adminOrders();
    reports = await market.adminReports();
    reviews = (await market.api.get('/api/admin/reviews'))['reviews'] as List;
    if (mounted) setState(() {});
  }

  @override
  void initState() {
    super.initState();
    load();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Quản trị hệ thống')),
    body: !market.isAdmin
        ? const Center(child: Text('Bạn không có quyền truy cập'))
        : Column(children: [
            Padding(
              padding: const EdgeInsets.all(8),
              child: Wrap(spacing: 8, children: [
                ChoiceChip(label: const Text('Tổng quan'), selected: tab == 0, onSelected: (_) => setState(() => tab = 0)),
                ChoiceChip(label: const Text('Người dùng'), selected: tab == 1, onSelected: (_) => setState(() => tab = 1)),
                ChoiceChip(label: const Text('Tin đăng'), selected: tab == 2, onSelected: (_) => setState(() => tab = 2)),
                ChoiceChip(label: const Text('Đơn hàng'), selected: tab == 3, onSelected: (_) => setState(() => tab = 3)),
                ChoiceChip(label: const Text('Báo cáo'), selected: tab == 4, onSelected: (_) => setState(() => tab = 4)),
                ChoiceChip(label: const Text('Đánh giá'), selected: tab == 5, onSelected: (_) => setState(() => tab = 5)),
                ActionChip(label: const Text('Hỗ trợ'), avatar: const Icon(Icons.support_agent), onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => SupportPage(store: market, adminMode: true)))),
                ActionChip(label: const Text('Danh mục'), avatar: const Icon(Icons.category_outlined), onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => CategoriesAdminPage(store: market)))),
              ]),
            ),
            Expanded(child: ListView(padding: const EdgeInsets.all(12), children: [
              if (tab == 0) ...[
                _stat('Người dùng', stats['users']),
                _stat('Đã xác minh', stats['verified']),
                _stat('Chờ xác minh', stats['pendingVerify']),
                _stat('Tin đăng', stats['listings']),
                _stat('Tin chờ duyệt', stats['pendingListings']),
                _stat('Đơn hàng', stats['orders']),
                _stat('Báo cáo chờ', stats['reports']),
              ],
              if (tab == 1)
                ...users.map((u) => Card(child: ListTile(
                      title: Text(u.name),
                      subtitle: Text('${u.email}\n${u.verified ? 'Đã xác minh' : 'Chưa xác minh'} · ${u.banned ? 'Đã khóa' : u.role}'),
                      isThreeLine: true,
                      trailing: Wrap(children: [
                        if (!u.verified) IconButton(icon: const Icon(Icons.verified), onPressed: () async { await market.adminPatchUser(u.id, {'verified': true}); load(); }),
                        IconButton(icon: Icon(u.banned ? Icons.lock_open : Icons.lock), onPressed: () async { await market.adminPatchUser(u.id, {'banned': !u.banned}); load(); }),
                      ]),
                    ))),
              if (tab == 2)
                SwitchListTile(title: const Text('Chỉ xem tin chờ duyệt'), value: pendingOnly, onChanged: (v) => setState(() => pendingOnly = v)),
              if (tab == 2 && listings.where((p) => !pendingOnly || p.moderationStatus == 'pending').isEmpty)
                const Padding(padding: EdgeInsets.all(24), child: Text('Không có tin phù hợp')),
              if (tab == 2)
                ...listings.where((p) => !pendingOnly || p.moderationStatus == 'pending').map((p) => Card(child: ListTile(
                      title: Text(p.title),
                      subtitle: Text('${p.sellerName} · ${p.status}\n${p.moderationStatus == 'pending' ? 'Chờ duyệt' : p.moderationReason}'),
                      trailing: const Icon(Icons.chevron_right),
                      onTap: () async {
                        await Navigator.push(context, MaterialPageRoute(builder: (_) => ListingModerationPage(listing: p)));
                        load();
                      },
                    ))),
              if (tab == 3)
                ...orders.map((o) => Card(child: ListTile(title: Text(o.title), subtitle: Text('${o.status} · ${money(o.price)}')))),
              if (tab == 4)
                ...reports.map((r) => Card(child: ListTile(
                      title: Text('${r['status']}'),
                      subtitle: Text('${r['reason']}'),
                      trailing: r['status'] == 'Chờ xử lý'
                          ? TextButton(onPressed: () async { await market.resolveReport(r['id'] as String); load(); }, child: const Text('Xử lý'))
                          : null,
                    ))),
              if (tab == 5)
                ...reviews.map((r) => Card(child: ListTile(
                  title: Text('${r['rating']}/5 · ${r['hidden'] == 1 ? 'Đã ẩn' : 'Công khai'}'),
                  subtitle: Text('${r['comment']}'),
                  trailing: TextButton(child: Text(r['hidden'] == 1 ? 'Hiện lại' : 'Ẩn'), onPressed: () async {
                    try {
                      await market.api.patch('/api/admin/reviews/${r['id']}', {'hidden': r['hidden'] != 1});
                      await load();
                    } catch (e) { if (context.mounted) notice(context, e.toString()); }
                  }),
                ))),
            ])),
          ]),
  );

  Widget _stat(String k, Object? v) => Card(child: ListTile(title: Text(k), trailing: Text('${v ?? 0}')));
}

class ProductFiltersPage extends StatefulWidget {
  const ProductFiltersPage({super.key, required this.initial});
  final Map<String, String> initial;
  @override
  State<ProductFiltersPage> createState() => _ProductFiltersPageState();
}

class _ProductFiltersPageState extends State<ProductFiltersPage> {
  final form = GlobalKey<FormState>();
  late final Map<String, TextEditingController> fields;
  late String condition, sort;
  @override
  void initState() {
    super.initState();
    fields = {for (final key in ['minPrice', 'maxPrice', 'location', 'university']) key: TextEditingController(text: widget.initial[key] ?? '')};
    condition = widget.initial['condition'] ?? '';
    sort = widget.initial['sort'] ?? 'newest';
  }
  @override
  void dispose() { for (final c in fields.values) { c.dispose(); } super.dispose(); }
  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Lọc và sắp xếp')),
    body: Form(key: form, child: ListView(padding: const EdgeInsets.all(18), children: [
      for (final entry in {'minPrice': 'Giá từ (đ)', 'maxPrice': 'Giá đến (đ)', 'location': 'Khu vực', 'university': 'Trường của người bán'}.entries)
        Padding(padding: const EdgeInsets.only(bottom: 14), child: TextFormField(
          controller: fields[entry.key], decoration: InputDecoration(labelText: entry.value),
          keyboardType: entry.key.endsWith('Price') ? TextInputType.number : TextInputType.text,
          validator: (value) {
            if (!entry.key.endsWith('Price') || (value ?? '').trim().isEmpty) return null;
            final n = int.tryParse(value!.trim());
            if (n == null || n < 0) return 'Nhập số tiền hợp lệ';
            if (entry.key == 'maxPrice') {
              final min = int.tryParse(fields['minPrice']!.text.trim());
              if (min != null && n < min) return 'Giá đến phải lớn hơn hoặc bằng giá từ';
            }
            return null;
          },
        )),
      DropdownButtonFormField<String>(initialValue: condition, decoration: const InputDecoration(labelText: 'Tình trạng'),
        items: ['', ...conditions].map((v) => DropdownMenuItem(value: v, child: Text(v.isEmpty ? 'Mọi tình trạng' : v))).toList(),
        onChanged: (v) => setState(() => condition = v!)),
      const SizedBox(height: 14),
      DropdownButtonFormField<String>(initialValue: sort, decoration: const InputDecoration(labelText: 'Sắp xếp'),
        items: const [DropdownMenuItem(value: 'newest', child: Text('Mới nhất')), DropdownMenuItem(value: 'price_asc', child: Text('Giá tăng dần')), DropdownMenuItem(value: 'price_desc', child: Text('Giá giảm dần'))],
        onChanged: (v) => setState(() => sort = v!)),
      const SizedBox(height: 20),
      FilledButton(onPressed: () {
        if (!form.currentState!.validate()) return;
        Navigator.pop(context, {for (final e in fields.entries) if (e.value.text.trim().isNotEmpty) e.key: e.value.text.trim(), if (condition.isNotEmpty) 'condition': condition, 'sort': sort});
      }, child: const Text('Áp dụng')),
      TextButton(onPressed: () => Navigator.pop(context, <String, String>{}), child: const Text('Xóa bộ lọc')),
    ])),
  );
}

class ReviewPage extends StatefulWidget {
  const ReviewPage({super.key, required this.orderId});
  final String orderId;
  @override
  State<ReviewPage> createState() => _ReviewPageState();
}

class _ReviewPageState extends State<ReviewPage> {
  final form = GlobalKey<FormState>();
  final comment = TextEditingController();
  int rating = 5;
  bool saving = false;
  @override
  void dispose() { comment.dispose(); super.dispose(); }
  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Đánh giá giao dịch')),
    body: Form(key: form, child: ListView(padding: const EdgeInsets.all(18), children: [
      DropdownButtonFormField<int>(
        initialValue: rating,
        decoration: const InputDecoration(labelText: 'Số sao'),
        items: [1, 2, 3, 4, 5].map((n) => DropdownMenuItem(value: n, child: Text('$n sao'))).toList(),
        onChanged: saving ? null : (n) => setState(() => rating = n!),
      ),
      const SizedBox(height: 16),
      TextFormField(controller: comment, maxLength: 1000, maxLines: 4,
        decoration: const InputDecoration(labelText: 'Nhận xét về giao dịch'),
        validator: (v) => (v ?? '').trim().length < 3 ? 'Nhập ít nhất 3 ký tự' : null),
      FilledButton(onPressed: saving ? null : () async {
        if (!form.currentState!.validate()) return;
        setState(() => saving = true);
        try {
          await market.api.post('/api/orders/${widget.orderId}/review', {'rating': rating, 'comment': comment.text.trim()});
          market.refreshReviews();
          if (context.mounted) { notice(context, 'Đã gửi đánh giá'); Navigator.pop(context); }
        } catch (e) {
          if (context.mounted) notice(context, e.toString());
        } finally { if (mounted) setState(() => saving = false); }
      }, child: Text(saving ? 'Đang gửi...' : 'Gửi đánh giá')),
    ])),
  );
}

class SellerReviewsPage extends StatefulWidget {
  const SellerReviewsPage({super.key, required this.sellerId});
  final String sellerId;
  @override
  State<SellerReviewsPage> createState() => _SellerReviewsPageState();
}

class _SellerReviewsPageState extends State<SellerReviewsPage> {
  late Future<dynamic> result;
  @override
  void initState() { super.initState(); result = market.api.get('/api/users/${widget.sellerId}/reviews'); }
  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Đánh giá người bán')),
    body: FutureBuilder<dynamic>(future: result, builder: (context, snap) {
      if (snap.hasError) { return Center(child: Column(mainAxisSize: MainAxisSize.min, children: [
        const Text('Không tải được đánh giá'),
        TextButton(onPressed: () => setState(() => result = market.api.get('/api/users/${widget.sellerId}/reviews')), child: const Text('Thử lại')),
      ])); }
      if (!snap.hasData) return const Center(child: CircularProgressIndicator());
      final data = snap.data!;
      final reviews = data['reviews'] as List;
      return ListView(padding: const EdgeInsets.all(18), children: [
        Text('${(data['average'] as num).toStringAsFixed(1)}/5 · ${data['count']} đánh giá', style: const TextStyle(fontSize: 22)),
        if (reviews.isEmpty) const Padding(padding: EdgeInsets.all(24), child: Text('Chưa có đánh giá')),
        ...reviews.map((r) => Card(child: ListTile(title: Text('${r['reviewerName']} · ${r['rating']}/5'), subtitle: Text('${r['comment']}')))),
      ]);
    }),
  );
}

class EmptyState extends StatelessWidget {
  const EmptyState({super.key, required this.icon, required this.text});
  final IconData icon;
  final String text;
  @override
  Widget build(BuildContext context) => Center(
    child: Padding(
      padding: const EdgeInsets.all(25),
      child: Column(mainAxisSize: MainAxisSize.min, children: [
        Icon(icon, size: 62, color: Colors.grey),
        const SizedBox(height: 14),
        Text(text, textAlign: TextAlign.center, style: const TextStyle(color: Colors.black54)),
      ]),
    ),
  );
}

