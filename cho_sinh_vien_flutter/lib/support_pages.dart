import 'dart:typed_data';
// ignore: deprecated_member_use
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'store.dart';

const supportStatuses = {'open': 'Chờ xử lý', 'in_progress': 'Đang xử lý', 'resolved': 'Đã giải quyết'};
void _notice(BuildContext context, Object message) => ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(message.toString())));

class SupportPage extends StatefulWidget {
  const SupportPage({super.key, required this.store, this.adminMode = false});
  final MarketStore store;
  final bool adminMode;
  @override
  State<SupportPage> createState() => _SupportPageState();
}

class _SupportPageState extends State<SupportPage> {
  List<dynamic> faq = [], tickets = [];
  bool loading = true, hasMore = false, busy = false;
  String status = '', error = '';
  int revision = 0;
  @override
  void initState() { super.initState(); load(); }
  Future<void> load({bool more = false}) async {
    final current = ++revision;
    try {
      final questions = widget.adminMode ? {'faq': []} : await widget.store.api.get('/api/support/faq');
      final endpoint = widget.adminMode ? '/api/admin/support' : '/api/support';
      final data = widget.store.signedIn ? await widget.store.api.get('$endpoint?status=$status&offset=${more ? tickets.length : 0}') : {'tickets': [], 'hasMore': false};
      if (mounted && current == revision) { setState(() {
        faq = questions['faq'] as List;
        tickets = more ? {...{for (final t in tickets) t['id']: t}, ...{for (final t in data['tickets'] as List) t['id']: t}}.values.toList() : data['tickets'] as List;
        hasMore = data['hasMore'] == true; loading = false; error = '';
      }); }
    } catch (e) { if (mounted && current == revision) setState(() { error = e.toString(); loading = false; }); }
  }
  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: Text(widget.adminMode ? 'Quản lý hỗ trợ' : 'Trung tâm hỗ trợ'), actions: [IconButton(onPressed: load, icon: const Icon(Icons.refresh))]),
    floatingActionButton: !widget.adminMode && widget.store.signedIn ? FloatingActionButton.extended(icon: const Icon(Icons.add), label: const Text('Gửi yêu cầu'), onPressed: () async {
      final id = await Navigator.push<String>(context, MaterialPageRoute(builder: (_) => SupportCreatePage(store: widget.store)));
      if (id != null && context.mounted) await Navigator.push(context, MaterialPageRoute(builder: (_) => SupportTicketPage(store: widget.store, ticketId: id)));
      await load();
    }) : null,
    body: loading ? const Center(child: CircularProgressIndicator()) : RefreshIndicator(onRefresh: load, child: ListView(padding: const EdgeInsets.fromLTRB(16, 16, 16, 100), physics: const AlwaysScrollableScrollPhysics(), children: [
      if (error.isNotEmpty) ListTile(title: Text(error), trailing: TextButton(onPressed: load, child: const Text('Thử lại'))),
      if (!widget.adminMode) ...[
        const Text('Câu hỏi thường gặp', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
        ...faq.map((q) => Card(child: ExpansionTile(title: Text('${q['question']}'), children: [Padding(padding: const EdgeInsets.all(16), child: Text('${q['answer']}'))]))),
        const SizedBox(height: 20), const Text('Yêu cầu của tôi', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
      ],
      if (!widget.store.signedIn) const Text('Đăng nhập từ tab Cá nhân để gửi và theo dõi yêu cầu hỗ trợ.'),
      if (widget.store.signedIn) ...[
        DropdownButtonFormField<String>(initialValue: status, decoration: const InputDecoration(labelText: 'Trạng thái'),
          items: [const DropdownMenuItem(value: '', child: Text('Tất cả')), ...supportStatuses.entries.map((e) => DropdownMenuItem(value: e.key, child: Text(e.value)))],
          onChanged: (v) { setState(() { status = v!; loading = true; }); load(); }),
        if (tickets.isEmpty && error.isEmpty) const Padding(padding: EdgeInsets.all(24), child: Text('Chưa có yêu cầu hỗ trợ phù hợp')),
        ...tickets.map((t) => Card(child: ListTile(title: Text('${t['subject']}'), subtitle: Text('${supportStatuses[t['status']]} · ${t['category']}${widget.adminMode ? '\n${t['ownerName']}' : ''}'), trailing: const Icon(Icons.chevron_right), onTap: () async {
          await Navigator.push(context, MaterialPageRoute(builder: (_) => SupportTicketPage(store: widget.store, ticketId: t['id'] as String)));
          await load();
        }))),
        if (hasMore) TextButton(onPressed: busy ? null : () async { setState(() => busy = true); await load(more: true); if (mounted) setState(() => busy = false); }, child: const Text('Xem thêm')),
      ],
    ])),
  );
}

class SupportCreatePage extends StatefulWidget {
  const SupportCreatePage({super.key, required this.store});
  final MarketStore store;
  @override
  State<SupportCreatePage> createState() => _SupportCreatePageState();
}

class _SupportCreatePageState extends State<SupportCreatePage> {
  final form = GlobalKey<FormState>();
  final subject = TextEditingController(), message = TextEditingController();
  String category = 'Tài khoản';
  XFile? image;
  bool busy = false;
  @override
  void dispose() { subject.dispose(); message.dispose(); super.dispose(); }
  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Gửi yêu cầu hỗ trợ')),
    body: Form(key: form, child: ListView(padding: const EdgeInsets.all(18), children: [
      const Text('Mô tả vấn đề và đính kèm ảnh nếu cần. Không gửi mật khẩu hoặc mã xác thực.'), const SizedBox(height: 16),
      TextFormField(controller: subject, maxLength: 120, decoration: const InputDecoration(labelText: 'Tiêu đề'), validator: (v) => (v ?? '').trim().length < 5 ? 'Nhập tiêu đề ít nhất 5 ký tự' : null),
      DropdownButtonFormField<String>(initialValue: category, decoration: const InputDecoration(labelText: 'Nhóm hỗ trợ'), items: ['Tài khoản', 'Tin đăng', 'Giao dịch', 'Khác'].map((v) => DropdownMenuItem(value: v, child: Text(v))).toList(), onChanged: (v) => category = v!),
      const SizedBox(height: 16), TextFormField(controller: message, maxLength: 4000, maxLines: 6, decoration: const InputDecoration(labelText: 'Mô tả vấn đề'), validator: (v) => (v ?? '').trim().length < 10 ? 'Mô tả ít nhất 10 ký tự' : null),
      OutlinedButton.icon(icon: const Icon(Icons.photo_outlined), label: Text(image?.name ?? 'Đính kèm ảnh JPG / PNG / WEBP, tối đa 5 MB'), onPressed: busy ? null : () async {
        try {
          final picked = await ImagePicker().pickImage(source: ImageSource.gallery, imageQuality: 85);
          if (picked != null && await picked.length() > 5 * 1024 * 1024) { if (context.mounted) _notice(context, 'Ảnh tối đa 5 MB'); return; }
          if (mounted) setState(() => image = picked);
        } catch (e) { if (context.mounted) _notice(context, e); }
      }),
      if (image != null) TextButton(onPressed: busy ? null : () => setState(() => image = null), child: const Text('Bỏ ảnh')),
      const SizedBox(height: 20), FilledButton(onPressed: busy ? null : () async {
        if (!form.currentState!.validate()) return;
        setState(() => busy = true);
        try {
          final result = await widget.store.api.createSupport(subject: subject.text.trim(), category: category, message: message.text.trim(), image: image);
          if (context.mounted) Navigator.pop(context, result['ticket']['id'] as String);
        } catch (e) { if (context.mounted) _notice(context, e); }
        finally { if (mounted) setState(() => busy = false); }
      }, child: Text(busy ? 'Đang gửi...' : 'Gửi yêu cầu')),
    ])),
  );
}

class SupportTicketPage extends StatefulWidget {
  const SupportTicketPage({super.key, required this.store, required this.ticketId});
  final MarketStore store;
  final String ticketId;
  @override
  State<SupportTicketPage> createState() => _SupportTicketPageState();
}

class _SupportTicketPageState extends State<SupportTicketPage> {
  Map<String, dynamic>? ticket;
  List<dynamic> replies = [];
  final message = TextEditingController();
  String status = 'in_progress', error = '';
  bool busy = false;
  Future<Uint8List>? attachment;
  @override
  void initState() { super.initState(); load(); }
  @override
  void dispose() { message.dispose(); super.dispose(); }
  Future<void> load() async {
    try {
      final result = await widget.store.api.get('/api/support/${widget.ticketId}');
      if (mounted) { setState(() {
        ticket = Map<String, dynamic>.from(result['ticket'] as Map); replies = result['replies'] as List; error = '';
        status = ticket!['status'] == 'open' ? 'in_progress' : ticket!['status'] as String;
        if (ticket!['attachmentUrl'] != null) attachment ??= widget.store.api.getBytes(ticket!['attachmentUrl'] as String);
      }); }
    } catch (e) { if (mounted) setState(() => error = e.toString()); }
  }
  Future<void> act(Future<void> Function() action) async {
    setState(() => busy = true);
    try { await action(); await load(); }
    catch (e) { if (mounted) _notice(context, e); }
    finally { if (mounted) setState(() => busy = false); }
  }
  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Chi tiết hỗ trợ'), actions: [IconButton(onPressed: load, icon: const Icon(Icons.refresh))]),
    body: ticket == null && error.isEmpty ? const Center(child: CircularProgressIndicator()) : ListView(padding: const EdgeInsets.all(18), children: [
      if (error.isNotEmpty) ListTile(title: Text(error), trailing: TextButton(onPressed: load, child: const Text('Thử lại'))),
      if (ticket != null) ...[
        Text('${ticket!['subject']}', style: Theme.of(context).textTheme.titleLarge),
        Text('${supportStatuses[ticket!['status']]} · ${ticket!['category']}\nNgười gửi: ${ticket!['ownerName']}'),
        const SizedBox(height: 16), Text('${ticket!['message']}'),
        if (attachment != null) FutureBuilder<Uint8List>(future: attachment, builder: (context, snap) => snap.hasData ? Padding(padding: const EdgeInsets.symmetric(vertical: 16), child: Image.memory(snap.data!, height: 250, fit: BoxFit.contain)) : snap.hasError ? const Text('Không tải được ảnh đính kèm') : const LinearProgressIndicator()),
        const Divider(height: 32), const Text('Trao đổi hỗ trợ', style: TextStyle(fontWeight: FontWeight.bold)),
        ...replies.map((r) => Card(child: Padding(padding: const EdgeInsets.all(14), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text('${r['authorName']} · ${r['authorRole'] == 'admin' ? 'Quản trị viên' : 'Sinh viên'}', style: const TextStyle(fontWeight: FontWeight.bold)), Text('${r['message']}'), Text(DateTime.parse(r['createdAt'] as String).toLocal().toString().substring(0, 16))])))),
        if (ticket!['status'] != 'resolved' || widget.store.isAdmin) ...[
          if (widget.store.isAdmin) DropdownButtonFormField<String>(key: ValueKey(ticket!['updatedAt']), initialValue: status, decoration: const InputDecoration(labelText: 'Trạng thái sau phản hồi'), items: supportStatuses.entries.map((e) => DropdownMenuItem(value: e.key, child: Text(e.value))).toList(), onChanged: (v) => status = v!),
          const SizedBox(height: 16), TextField(controller: message, maxLines: 4, maxLength: 4000, decoration: const InputDecoration(labelText: 'Nội dung phản hồi')),
          FilledButton(onPressed: busy ? null : () {
            if (message.text.trim().length < 3) { _notice(context, 'Phản hồi ít nhất 3 ký tự'); return; }
            act(() async { await widget.store.api.post('/api/support/${widget.ticketId}/replies', {'message': message.text.trim(), if (widget.store.isAdmin) 'status': status}); message.clear(); });
          }, child: Text(busy ? 'Đang gửi...' : 'Gửi phản hồi')),
        ] else TextButton(onPressed: busy ? null : () => act(() async { await widget.store.api.post('/api/support/${widget.ticketId}/reopen'); }), child: const Text('Vấn đề chưa được giải quyết — Mở lại yêu cầu')),
      ],
    ]),
  );
}
