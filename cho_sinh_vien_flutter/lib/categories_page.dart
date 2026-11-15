// ignore: deprecated_member_use
import 'package:flutter/material.dart';
import 'store.dart';

class CategoriesAdminPage extends StatefulWidget {
  const CategoriesAdminPage({super.key, required this.store});
  final MarketStore store;
  @override
  State<CategoriesAdminPage> createState() => _CategoriesAdminPageState();
}

class _CategoriesAdminPageState extends State<CategoriesAdminPage> {
  List<dynamic> categories = [];
  bool loading = true, busy = false;
  String? error;
  @override
  void initState() { super.initState(); load(); }
  Future<void> load() async {
    try {
      final data = await widget.store.api.get('/api/admin/categories');
      await widget.store.refreshCategories();
      if (mounted) setState(() { categories = data['categories'] as List; error = null; loading = false; });
    } catch (e) { if (mounted) setState(() { error = e.toString(); loading = false; }); }
  }
  void notice(Object message) => ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(message.toString())));
  Future<void> act(Future<void> Function() action) async {
    if (busy) return;
    setState(() => busy = true);
    try { await action(); await load(); }
    catch (e) { if (mounted) notice(e); }
    finally { if (mounted) setState(() => busy = false); }
  }
  Future<void> edit([Map? category]) async {
    final result = await showDialog<String>(context: context, builder: (_) => CategoryNameDialog(initialName: category?['name'] as String? ?? ''));
    if (result == null || !mounted) return;
    await act(() async {
      if (category == null) { await widget.store.api.post('/api/admin/categories', {'name': result}); }
      else { await widget.store.api.patch('/api/admin/categories/${category['id']}', {'name': result}); }
    });
  }
  Future<void> remove(Map category) async {
    final confirmed = await showDialog<bool>(context: context, builder: (context) => AlertDialog(
      title: const Text('Xóa danh mục chưa có tin?'), content: Text('${category['name']} sẽ được xóa khỏi danh sách.'),
      actions: [TextButton(onPressed: () => Navigator.pop(context, false), child: const Text('Hủy')), FilledButton(onPressed: () => Navigator.pop(context, true), child: const Text('Xóa'))],
    ));
    if (confirmed == true && mounted) await act(() async { await widget.store.api.delete('/api/admin/categories/${category['id']}'); });
  }
  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Quản lý danh mục'), actions: [IconButton(onPressed: load, icon: const Icon(Icons.refresh))]),
    floatingActionButton: FloatingActionButton.extended(onPressed: busy ? null : edit, icon: const Icon(Icons.add), label: const Text('Thêm danh mục')),
    body: loading ? const Center(child: CircularProgressIndicator()) : RefreshIndicator(onRefresh: load, child: ListView(padding: const EdgeInsets.fromLTRB(16, 16, 16, 100), physics: const AlwaysScrollableScrollPhysics(), children: [
      const Text('Ngừng sử dụng để chặn đăng tin mới. Tin cũ và lịch sử giao dịch vẫn được giữ. Chỉ xóa được danh mục chưa có tin.'),
      if (error != null) ListTile(title: Text(error!), trailing: TextButton(onPressed: load, child: const Text('Thử lại'))),
      ...categories.map((c) => Card(child: Padding(padding: const EdgeInsets.all(14), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text('${c['name']}', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
        Text('${c['listingCount']} tin · ${c['active'] == true ? 'Đang sử dụng' : 'Đã ngừng sử dụng'}'),
        Wrap(spacing: 8, children: [
          TextButton(onPressed: busy ? null : () => edit(c as Map), child: const Text('Đổi tên')),
          OutlinedButton(onPressed: busy ? null : () => act(() async { await widget.store.api.patch('/api/admin/categories/${c['id']}', {'active': c['active'] != true}); }), child: Text(c['active'] == true ? 'Ngừng sử dụng' : 'Sử dụng lại')),
          if (c['listingCount'] == 0) TextButton(onPressed: busy ? null : () => remove(c as Map), child: const Text('Xóa')),
        ]),
      ])))),
    ])),
  );
}

class CategoryNameDialog extends StatefulWidget {
  const CategoryNameDialog({super.key, this.initialName = ''});
  final String initialName;
  @override
  State<CategoryNameDialog> createState() => _CategoryNameDialogState();
}

class _CategoryNameDialogState extends State<CategoryNameDialog> {
  final form = GlobalKey<FormState>();
  late final TextEditingController name;
  @override
  void initState() { super.initState(); name = TextEditingController(text: widget.initialName); }
  @override
  void dispose() { name.dispose(); super.dispose(); }
  @override
  Widget build(BuildContext context) => AlertDialog(
    title: Text(widget.initialName.isEmpty ? 'Thêm danh mục' : 'Đổi tên danh mục'),
    content: Form(key: form, child: TextFormField(controller: name, autofocus: true, maxLength: 60, decoration: const InputDecoration(labelText: 'Tên danh mục'), validator: (v) {
      final value = (v ?? '').trim();
      if (value.length < 2) return 'Nhập tên ít nhất 2 ký tự';
      return value.toLowerCase() == 'tất cả' ? 'Tên này dành cho bộ lọc chung' : null;
    })),
    actions: [TextButton(onPressed: () => Navigator.pop(context), child: const Text('Hủy')), FilledButton(onPressed: () { if (form.currentState!.validate()) Navigator.pop(context, name.text.trim()); }, child: const Text('Lưu'))],
  );
}
