import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync,mkdirSync,mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import ts from 'typescript';
mkdirSync('.sites-runtime', {recursive:true});
const temp=mkdtempSync(path.resolve('.sites-runtime/techhub-tests-'));
for (const name of ['content', 'learning', 'media', 'server', 'exchange']) {
    const code = ts.transpileModule(readFileSync(`lib/${name}.ts`, 'utf8'), {
        compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 },
    }).outputText.replace(/from '(\.\/(?:content|learning|media|server))'/g, "from '$1.mjs'");
    writeFileSync(path.join(temp, `${name}.mjs`), code);
}
try{
const {handleHub,readBody}=await import(path.join(temp,'server.mjs'));
const {handleExchange}=await import(path.join(temp,'exchange.mjs'));
const sqlite=new DatabaseSync(':memory:');sqlite.exec('PRAGMA foreign_keys=ON;');for(const f of readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort())sqlite.exec(readFileSync('drizzle/'+f,'utf8'));
sqlite.exec('CREATE TABLE selfhost_media(id TEXT PRIMARY KEY,owner TEXT NOT NULL,mime TEXT NOT NULL,content BLOB NOT NULL)');
const db={prepare(sql){const state={values:[],bind(...v){this.values=v;return this},async all(){return {results:sqlite.prepare(sql).all(...this.values)}},async first(){return sqlite.prepare(sql).get(...this.values)||null},async run(){return sqlite.prepare(sql).run(...this.values)}};return state},async batch(stmts){sqlite.exec('BEGIN');try{const out=[];for(const s of stmts)out.push(await s.run());sqlite.exec('COMMIT');return out}catch(e){sqlite.exec('ROLLBACK');throw e}}};
const alice={id:'alice',name:'Alice',admin:false},bob={id:'bob',name:'Bob',admin:false},admin={id:'admin',name:'Moderator',admin:true};
const post=(who,body)=>handleHub(new Request('https://hub.test/api/hub',{method:'POST',headers:{'content-type':'application/json',origin:'https://hub.test'},body:JSON.stringify(body)}),db,who);
const get=who=>handleHub(new Request('https://hub.test/api/hub'),db,who);
const getThread = (who, thread, before, at) => {
    const params = new URLSearchParams({ thread });
    if (before) params.set('before', before);
    if (at) params.set('at', at);
    return handleHub(new Request('https://hub.test/api/hub?' + params), db, who);
};
const denied=async(fn,status)=>assert.rejects(fn,e=>e.status===status);
await denied(()=>readBody(new Request('https://hub.test',{method:'POST',body:'abcdef'}),3),413);
await denied(()=>post(null,{action:'profile',name:'x',bio:'',interests:''}),401);
await denied(()=>handleHub(new Request('https://hub.test/api/hub',{method:'POST',headers:{'content-type':'application/json',origin:'https://evil.test'},body:'{}'}),db,alice),403);
await post(alice,{action:'profile',name:'Alice',bio:'Dev',interests:'AI',admin:true});await post(bob,{action:'profile',name:'Bob',bio:'',interests:''});assert.equal((await get(alice)).me.admin,false);
await denied(()=>post(alice,{action:'sellerReview',target:'bob',status:'approved',reason:'self'}),403);
await denied(()=>post(alice,{action:'create',kind:'product',title:'Laptop',body:'test',category:'Laptop',payload:{price:100000}}),403);
await post(alice,{action:'seller'});await post(admin,{action:'sellerReview',target:'alice',status:'approved',reason:'Hồ sơ đã được kiểm tra nội bộ'});assert.equal((await get(alice)).me.seller_status,'approved');
const product=await post(alice,{action:'create',kind:'product',title:'Laptop thật để kiểm thử',body:'Không phải giao dịch',category:'Laptop',payload:{price:900000}});
const entry=await post(alice,{action:'create',kind:'post',title:'Bài thử',body:'Nội dung',category:'AI & Lập trình',payload:{}});
await post(bob,{action:'comment',target:entry.id,body:'Một câu trả lời'});await post(bob,{action:'link',target:entry.id,kind:'like',enabled:true});await post(bob,{action:'link',target:entry.id,kind:'like',enabled:true});assert.equal((await get(alice)).counts.find(c=>c.kind==='like').count,1);
await post(bob,{action:'progress',lesson:'python-0'});assert.equal((await get(bob)).progress.length,1);assert.equal((await get(alice)).progress.length,0);
await post(alice,{action:'order',items:[{id:product.id,quantity:2,price:1}],recipient:'Test',phone:'0900000000',address:'Địa chỉ giả lập'});const order=(await get(alice)).orders[0];assert.equal(order.total,1800000);assert.equal((await get(bob)).orders.length,0);
await denied(()=>post(bob,{action:'orderStep',target:order.id,status:'confirmed'}),404);await denied(()=>post(alice,{action:'orderStep',target:order.id,status:'delivered'}),409);for(const status of ['confirmed','shipping','delivered'])await post(alice,{action:'orderStep',target:order.id,status});assert.equal((await get(alice)).orders[0].events.length,4);
await post(bob,{action:'report',target:entry.id,reason:'Nội dung cần xem xét'});let report=(await get(bob)).reports[0];await denied(()=>post(alice,{action:'resolve',target:report.id,status:'resolved',hide:true,reason:'Không có quyền'}),403);await post(admin,{action:'resolve',target:report.id,status:'resolved',hide:true,reason:'Kiểm tra thủ công'});assert(!(await get(bob)).entities.some(e=>e.id===entry.id));assert((await get(admin)).entities.some(e=>e.id===entry.id&&e.status==='hidden'));
await post(bob,{action:'appeal',target:report.id,reason:'Xin xem xét bằng chứng bổ sung'});assert.equal((await get(bob)).reports[0].status,'appealed');await post(admin,{action:'resolve',target:report.id,status:'resolved',hide:false,reason:'Phản hồi báo cáo sau khiếu nại'});assert((await get(alice)).reports.some(r=>r.id===report.id));await post(alice,{action:'appeal',target:report.id,reason:'Chủ nội dung đề nghị xem xét'});assert.equal((await get(alice)).reports[0].status,'appealed');await post(admin,{action:'restore',target:entry.id,reason:'Đã kiểm tra lại'});assert((await get(bob)).entities.some(e=>e.id===entry.id));assert((await get(admin)).audit.length>=4);assert.equal((await get(bob)).audit.length,0);
await denied(()=>post(alice,{action:'link',target:'missing',kind:'follow',enabled:true}),400);
await post(alice, { action: 'comment', target: 'demo-post', body: 'Thử làm dự án nhỏ.' });
await post(bob, { action: 'comment', target: 'demo-post', body: 'Mình cũng đang thử.' });
await post(bob, { action: 'link', target: 'demo-post', kind: 'save', enabled: true });
await post(bob, { action: 'link', target: 'hardware', kind: 'join', enabled: true });
const sampleState = await get(bob);
assert.equal(sampleState.comments.filter(comment => comment.entity === 'demo-post').length, 2);
assert(!sampleState.entities.some(entity => entity.id === 'demo-post'));
assert(!sampleState.users.some(user => user.id.startsWith('sample:')));
assert(sampleState.links.some(link => link.target === 'demo-post' && link.kind === 'save'));
assert(sampleState.links.some(link => link.target === 'hardware' && link.kind === 'join'));
const review = await post(bob, {
    action: 'create', kind: 'review', title: 'Đủ dùng để học', body: 'Hai tuần sử dụng.',
    category: 'Laptop', payload: { product: product.id, rating: 4, pros: 'Gọn', cons: 'Pin vừa đủ' },
});
assert((await get(alice)).entities.some(entity => entity.id === review.id && entity.payload.product === product.id));
await denied(() => post(bob, { action: 'create', kind: 'review', title: 'Không có sản phẩm', body: 'Nội dung',
    category: 'Laptop', payload: { product: 'missing', rating: 4, pros: 'Gọn', cons: 'Pin vừa đủ' } }), 400);
// Retired sample products cannot be ordered, rated or saved. Published seller products still work.
const { retiredProductIds, examples, news, hasRetiredProduct } = await import(path.join(temp, 'content.mjs'));
assert(![...examples, ...news].some(item => item.kind === 'product' || item.kind === 'review'));
for (const id of retiredProductIds) {
    await denied(() => post(bob, { action: 'create', kind: 'review', title: 'Sản phẩm mẫu cũ', body: 'Nội dung',
        category: 'Laptop', payload: { product: id, rating: 4, pros: 'Gọn', cons: 'Pin vừa đủ' } }), 400);
    await denied(() => post(bob, { action: 'link', target: id, kind: 'save', enabled: true }), 404);
    await denied(() => post(bob, { action: 'order', items: [{ id, quantity: 1 }], recipient: 'Test',
        phone: '0900000000', address: 'Địa chỉ giả lập' }), 400);
    assert(hasRetiredProduct({ kind: 'review', payload: { product: id } }));
}
assert(!(await get(bob)).entities.some(hasRetiredProduct));
assert(!hasRetiredProduct((await get(bob)).entities.find(item => item.id === product.id)));
await post(bob, { action: 'link', target: product.id, kind: 'save', enabled: true });
assert((await get(bob)).links.some(link => link.target === product.id && link.kind === 'save'));
const firstPage = await getThread(alice, entry.id);
const original = firstPage.comments.find(comment => comment.author === 'Bob');
assert.equal(original.body, 'Một câu trả lời');
assert.equal(original.reply_to, null);
assert.equal(firstPage.total, 1);
await denied(() => post(null, { action: 'comment', target: entry.id, body: 'Ẩn danh', replyTo: original.id }), 401);
await post(alice, { action: 'comment', target: entry.id, body: 'Cảm ơn Bob, mình đã thử được.', replyTo: original.id });
const bobView = await getThread(bob, entry.id);
const answer = bobView.comments.find(comment => comment.reply_to === original.id);
assert.equal(answer.author, 'Alice');
assert.equal(answer.reply_author, 'Bob');
assert.equal(bobView.total, 2);
assert.equal((await get(bob)).counts.find(count => count.kind === 'comment' && count.target === entry.id).count, 2);
await denied(() => post(alice, { action: 'comment', target: 'demo-post', body: 'Sai bài viết', replyTo: original.id }), 400);
await denied(() => getThread(alice, 'demo-post', original.id), 400);
await denied(() => getThread(alice, 'missing'), 404);
assert.deepEqual(await getThread(alice, 'demo-question'), { before: null, comments: [], total: 0 });

// Use a tied timestamp to check that paging neither skips nor repeats older replies.
const olderComment = sqlite.prepare('INSERT INTO comments(id,entity,owner,body,created_at) VALUES(?,?,?,?,?)');
for (let i = 0; i < 63; i++) olderComment.run('older-' + String(i).padStart(2, '0'), entry.id, bob.id, 'Bình luận cũ', '2025-01-01T00:00:00.000Z');
let batch = await getThread(bob, entry.id);
let collected = [];
while (true) {
    collected = [...batch.comments, ...collected];
    if (!batch.before) break;
    batch = await getThread(bob, entry.id, batch.before);
}
assert.equal(collected.length, 65);
assert.equal(new Set(collected.map(comment => comment.id)).size, 65);
assert.equal(collected[0].id, 'older-00');
assert(collected.some(comment => comment.id === answer.id && comment.reply_to === original.id));
// Existing v5 posts start without edit metadata.
const beforeEdit = (await get(alice)).entities.find(item => item.id === entry.id);
assert.equal(beforeEdit.author_hidden, 0);
assert.equal(beforeEdit.edited_at, null);
const edit = { action: 'editPost', target: entry.id, title: 'Bài đã sửa', body: 'Nội dung mới', editedAt: null };
await denied(() => post(bob, edit), 404);
await denied(() => post(admin, edit), 404);
await denied(() => post(alice, { ...edit, target: product.id }), 404);
await denied(() => post(alice, { ...edit, target: 'demo-post' }), 404);
await post(alice, edit);
const edited = (await get(bob)).entities.find(item => item.id === entry.id);
assert.equal(edited.title, 'Bài đã sửa');
assert.equal(edited.body, 'Nội dung mới');
assert.equal(edited.created_at, beforeEdit.created_at);
assert(edited.edited_at);
await denied(() => post(alice, edit), 409);

const hide = { action: 'setPostVisibility', target: entry.id, hidden: true };
await denied(() => post(bob, hide), 404);
await post(alice, hide);
await post(alice, hide);
assert.equal((await get(alice)).entities.find(item => item.id === entry.id).author_hidden, 1);
const other = await get(bob);
assert(!other.entities.some(item => item.id === entry.id));
assert(!other.comments.some(comment => comment.entity === entry.id));
assert(!other.counts.some(count => count.target === entry.id));
await denied(() => getThread(bob, entry.id), 404);
await denied(() => post(bob, { action: 'comment', target: entry.id, body: 'Bình luận bài đang ẩn' }), 404);
await denied(() => post(bob, { action: 'link', target: entry.id, kind: 'save', enabled: true }), 404);

const show = { ...hide, hidden: false };
const moderate = { action: 'moderatePost', target: entry.id, reason: 'Xử lý nội dung vi phạm' };
await denied(() => post(alice, moderate), 403);
await post(admin, moderate);
await denied(() => post(alice, show), 409);
await denied(() => post(alice, { ...edit, editedAt: edited.edited_at }), 409);
await post(admin, { action: 'restore', target: entry.id, reason: 'Đã xem xét lại' });
assert(!((await get(bob)).entities.some(item => item.id === entry.id)));
await post(alice, show);
const restored = (await get(bob)).entities.find(item => item.id === entry.id);
assert.equal(restored.title, edited.title);
assert.equal(restored.author_hidden, 0);
assert.equal((await getThread(bob, entry.id)).total, 65);
assert((await get(admin)).audit.some(event => event.action === 'hide_content' && event.target === entry.id && event.reason === moderate.reason));
const creator = { id: 'notice-creator', name: 'Hà', admin: false };
const member = { id: 'notice-member', name: 'Bình', admin: false };
const guest = { id: 'notice-guest', name: 'Chi', admin: false };
const getNotifications = (who, mode = 'list', before) => {
    const params = new URLSearchParams({ notifications: mode });
    if (before) params.set('before', before);
    return handleHub(new Request('https://hub.test/api/hub?' + params), db, who);
};
await denied(() => getNotifications(null), 401);
const conversation = await post(creator, {
    action: 'create', kind: 'question', title: 'Thông báo cho thành viên', body: 'Nội dung trao đổi',
    category: 'Hỏi đáp', payload: {},
});
const notify = (who, body, replyTo) => post(who, { action: 'comment', target: conversation.id, body, replyTo });
await notify(creator, 'Chủ bài bổ sung thông tin.');
assert.deepEqual(await getNotifications(creator, 'count'), { unread: 0 });
await notify(member, 'Bình luận của Bình.');
let inbox = await getNotifications(creator);
assert.equal(inbox.unread, 1);
assert.equal(inbox.notifications.length, 1);
const firstNotice = inbox.notifications[0];
assert.equal(firstNotice.kind, 'comment');
assert.equal(firstNotice.actor, member.name);
assert.equal(firstNotice.title, 'Thông báo cho thành viên');
assert.equal(firstNotice.read_at, null);
assert.equal((await getNotifications(member)).notifications.length, 0);

const readFirst = { action: 'openNotification', comment: firstNotice.comment };
await denied(() => post(member, readFirst), 404);
await denied(() => getNotifications(member, 'list', firstNotice.comment), 404);
await notify(guest, 'Chi trả lời Bình.', firstNotice.comment);
inbox = await getNotifications(creator);
assert.equal(inbox.unread, 2);
assert(inbox.notifications.every(item => item.kind === 'comment'));
const memberInbox = await getNotifications(member);
assert.equal(memberInbox.unread, 1);
assert.equal(memberInbox.notifications[0].kind, 'reply');
assert.equal(memberInbox.notifications[0].actor, guest.name);
assert.equal((await getNotifications(guest)).unread, 0);

const creatorComment = (await getThread(creator, conversation.id)).comments.find(comment => comment.owner === creator.id);
await notify(member, 'Bình trả lời chủ bài.', creatorComment.id);
inbox = await getNotifications(creator);
assert.equal(inbox.unread, 3);
assert.equal(inbox.notifications.filter(notice => notice.body === 'Bình trả lời chủ bài.').length, 1);
assert.equal(inbox.notifications.find(notice => notice.body === 'Bình trả lời chủ bài.').kind, 'reply');

const opened = await post(creator, readFirst);
assert.equal(opened.item.id, conversation.id);
assert.equal(opened.unread, 2);
assert((await getNotifications(creator)).notifications.find(item => item.comment === firstNotice.comment).read_at);
assert.equal((await post(creator, readFirst)).unread, 2);
assert.equal((await post(creator, { action: 'readAllNotifications' })).unread, 0);
assert((await getNotifications(creator)).notifications.every(item => item.read_at));
assert.equal((await getNotifications(member)).unread, 1);

const setVisibility = (hidden) => post(creator, { action: 'setPostVisibility', target: conversation.id, hidden });
await setVisibility(true);
assert.deepEqual(await getNotifications(member), { notifications: [], unread: 0, before: null });
const memberNotice = { action: 'openNotification', comment: memberInbox.notifications[0].comment };
await denied(() => post(member, memberNotice), 404);
await setVisibility(false);
assert.equal((await getNotifications(member)).unread, 1);

const insertNotice = sqlite.prepare('INSERT INTO notifications(recipient,comment,kind,created_at) VALUES(?,?,?,?)');
const later = '2099-01-01T00:00:00.000Z';
for (let index = 0; index < 35; index++) {
    const id = 'later-' + String(index).padStart(2, '0');
    olderComment.run(id, conversation.id, member.id, 'Bình luận mới hơn', later);
    insertNotice.run(creator.id, id, 'comment', later);
}
const newerNotices = await getNotifications(creator);
const olderNotices = await getNotifications(creator, 'list', newerNotices.before);
assert.equal(newerNotices.notifications.length, 20);
assert.equal(olderNotices.notifications.length, 18);
assert.equal(olderNotices.before, null);
assert.equal(new Set([...newerNotices.notifications, ...olderNotices.notifications].map(item => item.comment)).size, 38);
assert(!(await getThread(creator, conversation.id)).comments.some(comment => comment.id === firstNotice.comment));
const anchored = await getThread(creator, conversation.id, undefined, firstNotice.comment);
assert.equal(anchored.comments.at(-1).id, firstNotice.comment);
// The nine v5.2 keys remain valid and a new lesson is stored once per member.
const { courses } = await import(path.join(temp, 'learning.mjs'));
const learningIds = courses.flatMap(course => course.lessons.map(lesson => lesson.id));
assert.equal(learningIds.length, new Set(learningIds).size);
for (const prefix of ['python', 'ai', 'hardware']) {
    for (const index of [0, 1, 2]) assert(learningIds.includes(`${prefix}-${index}`));
}
assert((await get(bob)).progress.some(entry => entry.lesson === 'python-0'));
await post(bob, { action: 'progress', lesson: 'iot-3' });
await post(bob, { action: 'progress', lesson: 'iot-3' });
assert.deepEqual((await get(bob)).progress.map(entry => entry.lesson).sort(), ['iot-3', 'python-0']);
assert.deepEqual((await get(alice)).progress, []);
await denied(() => post(bob, { action: 'progress', lesson: 'iot-missing' }), 400);
const phoneCourse = courses.find(course => course.id === 'phone-repair');
assert.equal(phoneCourse.lessons.length, 8);
assert(phoneCourse.lessons.every(lesson => lesson.practice.length && lesson.sections.length
    && lesson.sources?.length && lesson.quiz.choices[lesson.quiz.correct]));
await post(bob, { action: 'progress', lesson: 'phone-repair-0' });
await post(bob, { action: 'progress', lesson: 'phone-repair-7' });
assert.deepEqual((await get(bob)).progress.map(entry => entry.lesson).sort(),
    ['iot-3', 'phone-repair-0', 'phone-repair-7', 'python-0']);
// Media belongs to the uploader and must match the attachment type. Lessons are admin-managed.
const mediaFixture = (owner, mime) => {
    const id = crypto.randomUUID();
    sqlite.prepare('INSERT INTO selfhost_media VALUES(?,?,?,?)').run(id, owner, mime, new Uint8Array([1]));
    return '/media/' + id;
};
const image = mediaFixture(alice.id, 'image/png');
const video = mediaFixture(alice.id, 'video/mp4');
const otherVideo = mediaFixture(bob.id, 'video/webm');
const adminImage = mediaFixture(admin.id, 'image/jpeg');
const adminVideo = mediaFixture(admin.id, 'video/webm');
const createMediaPost = { action: 'create', kind: 'post', title: 'Ảnh và video', body: 'Nội dung thử', category: 'Học cùng nhau', payload: { image, video } };
await denied(() => post(alice, { ...createMediaPost, payload: { image: video } }), 400);
await denied(() => post(alice, { ...createMediaPost, payload: { video: otherVideo } }), 400);
const mediaPost = await post(alice, createMediaPost);
const item = () => get(alice).then(state => state.entities.find(entry => entry.id === mediaPost.id));
assert.deepEqual((await item()).payload, { image, video });
const change = { action: 'editPost', target: mediaPost.id, title: 'Sửa nội dung', body: 'Đã sửa', editedAt: null };
await denied(() => post(bob, { ...change, attachments: { video: otherVideo } }), 404);
await denied(() => post(alice, { ...change, attachments: { video: otherVideo } }), 400);
await post(alice, change);
assert.deepEqual((await item()).payload, { image, video });
await post(alice, { ...change, editedAt: (await item()).edited_at, attachments: { image: null } });
assert.deepEqual((await item()).payload, { video });
const lesson = { action: 'setLessonMedia', lesson: 'python-0' };
await denied(() => post(alice, { ...lesson, attachments: { image, video } }), 403);
await denied(() => post(admin, { ...lesson, attachments: { video } }), 400);
await denied(() => post(admin, { ...lesson, lesson: 'python-missing', attachments: {} }), 400);
await post(admin, { ...lesson, attachments: { image: adminImage, video: adminVideo } });
assert.deepEqual((await get(bob)).lessonMedia.map(row => ({ ...row })), [{ lesson: 'python-0', image: adminImage, video: adminVideo }]);
await post(admin, { ...lesson, attachments: { image: null } });
assert.deepEqual((await get(bob)).lessonMedia.map(row => ({ ...row })), [{ lesson: 'python-0', image: null, video: adminVideo }]);
const exchangeOrigin = 'https://hub.test';
const exchangeUrl = exchangeOrigin + '/api/exchanges';
const exchangePost = (who, body, origin = exchangeOrigin) => handleExchange(new Request(exchangeUrl, {
    method: 'POST', headers: { 'content-type': 'application/json', origin }, body: JSON.stringify(body),
}), sqlite, who, exchangeOrigin);
const exchangeGet = (who, params = {}) => handleExchange(new Request(exchangeUrl + '?' + new URLSearchParams(params)),
    sqlite, who, exchangeOrigin);
const listItem = async (who, title) => (await exchangePost(who, {
    action: 'list', title, description: 'Món đã qua sử dụng', wanted: '',
})).id;
const keyboard = await listItem(alice, 'Bàn phím');
const mouse = await listItem(bob, 'Chuột');
const headset = await listItem(admin, 'Tai nghe');
const propose = (who, offered, requested) => exchangePost(who, {
    action: 'propose', offered, requested, body: 'Bạn muốn đổi hai món này không?',
});
await denied(() => exchangeGet(null), 401);
await denied(() => exchangePost(alice, { action: 'withdraw', item: keyboard }, 'https://outside.test'), 403);
await denied(() => propose(alice, mouse, keyboard), 400);
await denied(() => propose(alice, keyboard, keyboard), 400);
const { id: exchange } = await propose(alice, keyboard, mouse);
assert.equal((await propose(bob, mouse, keyboard)).id, exchange);
const { id: competing } = await propose(admin, headset, mouse);
const readThread = (who, id = exchange, before) => exchangeGet(who, before ? { exchange: id, before } : { exchange: id });
const accept = (who, id = exchange) => exchangePost(who, { action: 'accept', exchange: id });
const say = (who, body, id = exchange) => exchangePost(who, { action: 'message', exchange: id, body });
assert(!(await exchangeGet(admin)).exchanges.some(row => row.id === exchange));
await denied(() => readThread(admin), 404);
await denied(() => say(admin, 'Tin nhắn ngoài cuộc'), 404);
await denied(() => accept(admin), 404);
await denied(() => accept(alice), 409);
await say(bob, 'Mình đồng ý thảo luận.');
await accept(alice);
await accept(alice);
let summary = (await readThread(bob)).exchange;
assert.equal(summary.proposer_accepted, 1);
assert.equal(summary.recipient_accepted, 0);
assert.equal(summary.status, 'pending');
assert.equal((await exchangeGet(admin)).items.find(item => item.id === mouse).status, 'open');
await Promise.all([accept(bob), accept(bob)]);
summary = (await readThread(alice)).exchange;
assert.equal(summary.status, 'agreed');
assert.equal(summary.recipient_accepted, 1);
assert.equal((await readThread(admin, competing)).exchange.status, 'cancelled');
assert.equal((await exchangeGet(alice)).items.find(item => item.id === keyboard).status, 'exchanged');
assert(!(await exchangeGet(admin)).items.some(item => item.id === mouse));
await denied(() => accept(bob, competing), 409);
await denied(() => propose(admin, headset, mouse), 409);
await denied(() => exchangePost(alice, { action: 'cancel', exchange }), 409);
for (let i = 0; i < 43; i++) await say(alice, 'Hẹn bàn giao ' + i);
const recent = await readThread(bob);
const earlier = await readThread(bob, exchange, recent.before);
assert.equal(recent.messages.length, 40);
assert.equal(earlier.messages.length, 5);
assert.equal(earlier.before, null);
assert(earlier.messages.at(-1).id < recent.messages[0].id);
assert.equal((await get(alice)).orders.length, 1);

const speaker = await listItem(bob, 'Loa');
const { id: withdrawn } = await propose(admin, headset, speaker);
await denied(() => exchangePost(alice, { action: 'withdraw', item: speaker }), 404);
await exchangePost(bob, { action: 'withdraw', item: speaker });
assert.equal((await readThread(admin, withdrawn)).exchange.status, 'cancelled');
await denied(() => say(bob, 'Đã gỡ món', withdrawn), 409);
const monitor = await listItem(bob, 'Màn hình');
const { id: cancelled } = await propose(bob, monitor, headset);
await exchangePost(admin, { action: 'cancel', exchange: cancelled });
assert.equal((await readThread(bob, cancelled)).exchange.status, 'cancelled');
assert.equal((await exchangeGet(bob)).items.find(item => item.id === monitor).status, 'open');
const tablet = await listItem(alice, 'Máy tính bảng');
const { id: firstFinal } = await propose(bob, monitor, tablet);
const { id: secondFinal } = await propose(admin, headset, tablet);
await say(alice, 'Mình đã đọc đề nghị thứ nhất', firstFinal);
await say(alice, 'Mình đã đọc đề nghị thứ hai', secondFinal);
await accept(bob, firstFinal);
await accept(admin, secondFinal);
const finals = await Promise.allSettled([accept(alice, firstFinal), accept(alice, secondFinal)]);
assert.equal(finals.filter(result => result.status === 'fulfilled').length, 1);
assert.equal(finals.find(result => result.status === 'rejected').reason.status, 409);
assert.deepEqual([(await readThread(alice, firstFinal)).exchange.status,
    (await readThread(alice, secondFinal)).exchange.status].sort(), ['agreed', 'cancelled']);
assert.equal(sqlite.prepare('PRAGMA foreign_key_check').all().length, 0);
console.log('PASS: authentication, origin checks, server roles, seller approval, posts/comments, idempotent reactions, progress isolation, trusted order pricing, order ownership/transitions, moderation, appeals, audit visibility, sample threads, group membership, reviews, targeted replies, thread pagination, post editing, author visibility, moderator controls, notification delivery and isolation, read state, notification pagination, comment anchoring legacy/new lesson progress, media ownership/type, post media edits, admin-only lesson media, retired product rejection, private exchange chat and two-party consent.');
}finally{rmSync(temp,{recursive:true,force:true})}
