/* Language switch (English / Tiếng Việt).
   - Static text: elements with data-i18n="key" (innerHTML) and data-i18n-attr="attr=key;attr=key".
     The English is whatever index.html holds; only the Vietnamese lives here (VI_KEYS).
   - Text built by scripts: I18N.t("English sentence") returns the Vietnamese from VI_TEXT, or the English.
   - Concepts and relationships: NMAP.VI from js/data.vi.js is swapped into NMAP.NODES / EDGES / DOM in place.
   Switching fires a "langchange" event on window so each part can redraw. */
(function(){
const VI_KEYS={
skip:"Chuyển tới bản đồ khái niệm",
heroAria:"Bộ não 3D tạo từ các điểm sáng, chứa đồ thị khái niệm bên trong. Kéo để xoay, bấm vào một nút để mở.",
eyebrow:"Atlas học tập tương tác · khoa học thần kinh × MRI",
h1:"Bản đồ khái niệm<br>Khoa học thần kinh&nbsp;&amp;&nbsp;MRI",
lead:"Mỗi khái niệm là một <mark class=\"hl\">nút</mark>; mỗi đường nối là một <mark class=\"hl\">mối quan hệ</mark> được nêu rõ. Chọn một nút để đọc, đi theo các liên kết, tự kiểm tra và ghi chú. Lĩnh vực 01 và 02 đã hoàn chỉnh; các nút vàng là phần xem trước của Lĩnh vực 03 và 04.",
statsAria:"Tổng quan",stConcepts:"khái niệm",stLinks:"mối quan hệ",stQs:"câu hỏi ôn tập",stMri:"não MRI thật",
searchPh:"Tìm khái niệm, ví dụ T2*, myelin, không gian k",searchAria:"Tìm khái niệm",
chip1:"01 Thần kinh học",chip2:"02 Vật lý MRI",chip34:"03–04 xem trước",chip0:"Nút của tôi",
cue:"Cuộn để khám phá",
navAria:"Các phần",lg1:"Thần kinh học",lg2:"Vật lý MRI",lg3:"Hình ảnh học (xem trước)",clearSel:"Bỏ chọn",navMap:"Bản đồ",navLab:"Phòng thí nghiệm",navMri:"MRI 3D",navDg:"Sơ đồ",navQuiz:"Ôn tập",navBs:"Ý tưởng",
mapAria:"Bản đồ khái niệm khoa học thần kinh và vật lý MRI",
mapHint:"Kéo các nút để sắp xếp lại. Chọn một nút để thấy các mối quan hệ của nó dưới dạng mũi tên có nhãn.",
labKick:"Lĩnh vực 02 · thực hành",
labH:"Phòng thí nghiệm tương phản: vì sao chất trắng sáng trên T1 và tối trên T2",
labP:"Kéo TR, TE và TI và xem cùng ba loại mô đổi chỗ độ sáng. Đây là ý cốt lõi nối vật lý ở Lĩnh vực 02 với mọi ảnh chụp não bạn sẽ đọc.",
seqAria:"Chuỗi xung",se:"Spin echo",ir:"Phục hồi đảo (IR)",
trL:"TR, thời gian lặp lại",teL:"TE, thời gian vang",tiL:"TI, thời gian đảo",
pT1:"Trọng T1",pPD:"Mật độ proton",pT2:"Trọng T2",
sliceAria:"Lát cắt ngang não dạng sơ đồ, tô màu theo tín hiệu mô phỏng",
c2t:"Suy giảm ngang tại thời điểm đọc",
labNote:"Phương trình đơn giản hóa. Spin echo: S = PD·(1 − e<sup>−TR/T1</sup>)·e<sup>−TE/T2</sup>. Phục hồi đảo: S = PD·|1 − 2e<sup>−TI/T1</sup> + e<sup>−TR/T1</sup>|·e<sup>−TE/T2</sup>. T1/T2 của chất trắng và chất xám tại 3 T lấy từ Stanisz et al. 2005 (mô in vitro); giá trị của CSF và mật độ proton là gần đúng. Độ sáng tính tương đối so với mô sáng nhất. Lát cắt là sơ đồ, không phải ảnh chụp thật.",
mriKick:"Lĩnh vực 03 · giải phẫu thật",
mriH:"Trình xem MRI 3D: tìm các cấu trúc trong một bộ não thật",
mriP:"Đây là ảnh mẫu trọng T1 thật, MNI152, trung bình của nhiều bộ não người trưởng thành, nên chất trắng sáng và CSF tối, đúng như phòng thí nghiệm tương phản dự đoán. Chọn một mốc giải phẫu để nhảy tới, bấm vào lát cắt để di chuyển tâm ngắm, và chuyển sang 3D để xoay cả bộ não.",
viewAria:"Kiểu xem",vAx:"Ngang (axial)",vCo:"Đứng ngang (coronal)",vSa:"Đứng dọc (sagittal)",vAll:"Mọi mặt phẳng",
cut:"Cắt mở bộ não",cutDepth:"Độ sâu vết cắt",marks:"Mốc giải phẫu",marksHint:"Chọn một mốc để xem nó là gì và nằm ở đâu.",
nvLoad:"Tải bộ não 3D (khoảng 5 MB)",
nvHelp:"Bấm hoặc kéo trên lát cắt để di chuyển tâm ngắm. Cuộn trên lát cắt để đi qua từng lớp. Kéo chuột phải để chỉnh tương phản. Ở chế độ 3D, kéo để xoay.",
nvCredit:"Ảnh mẫu: ICBM 152 Nonlinear 2009 (Fonov et al. 2011), qua bộ ảnh demo của NiiVue. Copyright (C) 1993–2009 Louis Collins, McConnell Brain Imaging Centre, Montreal Neurological Institute, McGill University. Vị trí các mốc là gần đúng, chỉ dùng để học, không dùng cho lâm sàng. Trình xem: <a href=\"https://github.com/niivue/niivue\" target=\"_blank\" rel=\"noopener\">NiiVue</a> (BSD-2).",
dgKick:"Lĩnh vực 01 · tín hiệu đi như thế nào",dgH:"Sơ đồ",
dgNeuronH:"Nơ-ron, myelin và một synap hóa học",neuronAria:"Nơ-ron có sợi trục bọc myelin và hình phóng to một synap hóa học",
n1:"Điện thế hoạt động đi theo hướng này",n2:"Đuôi gai (nhận tín hiệu vào)",n3:"Thân tế bào (soma, nhân)",n4:"Đoạn đầu sợi trục",n5:"xung bắt đầu ở đây",
n6:"Eo Ranvier",n7:"Bao myelin (tế bào ít nhánh ở CNS,",n8:"tế bào Schwann ở PNS)",n9:"Cúc tận",n10:"cùng",
s1:"Cúc trước synap",s2:"Túi synap",s3:"Kênh Ca²⁺",s4:"Khe synap ~20–40 nm",s5:"Hướng ion",s6:"mở trong vài ms",s7:"Hướng chuyển hóa",s8:"protein G, chậm",s9:"Tế bào sau synap",
neuronNote:"Ca²⁺ đi vào qua kênh phụ thuộc điện thế kích hoạt sự hòa màng của túi và giải phóng chất dẫn truyền trong chưa đầy một mili giây (Südhof 2013). Sơ đồ; không theo tỉ lệ.",
apH:"Điện thế hoạt động",apAria:"Đường ghi điện thế của điện thế hoạt động",
a1:"Na⁺ vào:",a2:"khử cực",a3:"K⁺ ra, kênh Na⁺",a4:"bất hoạt: tái cực",a5:"tăng phân cực sau điện thế",a6:"ngưỡng ≈ −55 mV",a7:"nghỉ ≈ −70 mV",
apNote:"Giá trị điển hình, mV theo ms; thay đổi tùy loại nơ-ron. Mô hình định lượng: Hodgkin &amp; Huxley 1952.",
chainH:"Chuỗi tín hiệu MRI",chainP:"Từ một proton tới một điểm ảnh. Mỗi bước mở khái niệm tương ứng.",
quizKick:"Luyện truy xuất",quizH:"Tự kiểm tra",
quizP:"Truy xuất hiệu quả hơn đọc lại. Hãy trả lời trong đầu trước, rồi mới xem đáp án. Thẻ bạn đánh dấu “ôn lại” sẽ quay lại thường xuyên hơn.",
deck:"Bộ thẻ",dAll:"Mọi lĩnh vực",
bsKick:"Không gian của bạn",bsH:"Động não: thêm nút của riêng bạn",
bsP:"Một câu hỏi, một ý tưởng, một bài báo bạn đã đọc, một mối liên hệ bạn nghi ngờ. Gắn nó vào một khái niệm bằng một mối quan hệ, và nó sẽ xuất hiện trên bản đồ như một nút nét đứt.",
bsNode:"Nút của bạn",bsNodePh:"ví dụ: Mất myelin có làm thay đổi T1 trong trầm cảm không?",bsLink:"Nối với",bsRel:"Mối quan hệ",
bsRelPh:"ví dụ: đặt câu hỏi về, là ví dụ của, mâu thuẫn với",bsNote:"Ghi chú",bsNotePh:"Vì sao điều này quan trọng, bạn thấy nó ở đâu, cần kiểm tra gì tiếp theo",bsAdd:"Thêm vào bản đồ",
srcH:"Nguồn tham khảo",
srcP:"Các bài báo đã được đối chiếu với PubMed về tác giả, năm, tạp chí và mã định danh. Sách giáo khoa là tài liệu chuẩn cho kiến thức nền tảng. Trích dẫn giữ nguyên tiếng Anh.",
srcExt:"Để mở rộng: mỗi khái niệm là một mục trong danh sách NODES ở js/data.js (id, lĩnh vực, nhãn, giải thích, nguồn, câu hỏi), bản tiếng Việt nằm ở js/data.vi.js, và mỗi mối quan hệ là một dòng trong EDGES. Lĩnh vực 03–06 được thêm theo cùng cách."
};
const VI_TEXT={
"Neuro MRI knowledge map":"Bản đồ kiến thức Thần kinh & MRI",
"01 Foundations of neuroscience":"01 Nền tảng khoa học thần kinh","02 MRI physics":"02 Vật lý MRI",
"Concept map of neuroscience and MRI physics":"Bản đồ khái niệm khoa học thần kinh và vật lý MRI",
"How it connects":"Liên kết với khái niệm khác","Check yourself":"Tự kiểm tra","Sources":"Nguồn tham khảo","My notes":"Ghi chú của tôi",
"This":"Khái niệm này","this":"khái niệm này","Not linked yet.":"Chưa liên kết.","Delete node":"Xóa nút","Tap again to delete":"Bấm lần nữa để xóa",
"My notes on":"Ghi chú của tôi về",
"Your own words: what clicked, what is still fuzzy, links you see":"Bằng lời của bạn: điều gì đã hiểu, điều gì còn mơ hồ, những liên hệ bạn thấy",
"Saving…":"Đang lưu…","Saved to your account":"Đã lưu vào tài khoản","Saved in this browser; account sync failed":"Đã lưu trong trình duyệt này; đồng bộ tài khoản thất bại","Saved in this browser":"Đã lưu trong trình duyệt này",
"Neuron and synapse diagram":"Sơ đồ nơ-ron và synap","Action potential trace":"Đường ghi điện thế hoạt động","MRI signal chain":"Chuỗi tín hiệu MRI","Contrast lab":"Phòng thí nghiệm tương phản",
"White matter":"Chất trắng","Grey matter":"Chất xám","CSF":"CSF (dịch não tủy)","ventricles, sulci":"não thất, rãnh não",
"(inversion recovery only)":"(chỉ với phục hồi đảo)",
"Longitudinal recovery from inversion, Mz/M₀":"Phục hồi dọc sau xung đảo, Mz/M₀","Longitudinal recovery, Mz/M₀":"Phục hồi dọc, Mz/M₀",
"CSF nulled: a FLAIR-type image.":"CSF bị xóa tín hiệu: ảnh kiểu FLAIR.",
"White brighter than grey, CSF dark: the T1-weighted pattern.":"Chất trắng sáng hơn chất xám, CSF tối: kiểu ảnh trọng T1.",
"CSF brightest, grey over white: the T2-weighted pattern.":"CSF sáng nhất, chất xám sáng hơn chất trắng: kiểu ảnh trọng T2.",
"Little T1 or T2 effect: mostly proton-density weighting.":"Ít ảnh hưởng T1 hay T2: chủ yếu là trọng mật độ proton.",
"Mixed weighting: tissues are hard to tell apart.":"Trọng số pha trộn: khó phân biệt các mô.",
"known":"đã thuộc","of":"trên","Show answer":"Xem đáp án","Skip":"Bỏ qua","I knew it":"Mình đã biết","Review again":"Ôn lại","Open concept":"Mở khái niệm","No matches":"Không tìm thấy","Close":"Đóng",
"Not linked":"Không liên kết","relates to":"liên quan tới","Show on map":"Xem trên bản đồ","Delete":"Xóa",
"Nothing yet. Your first node will appear here and on the map as a dashed circle.":"Chưa có gì. Nút đầu tiên của bạn sẽ hiện ở đây và trên bản đồ dưới dạng vòng tròn nét đứt.",
"Added and saved to your account.":"Đã thêm và lưu vào tài khoản.","Added and saved in this browser.":"Đã thêm và lưu trong trình duyệt này.",
"Your notes and nodes sync to your account.":"Ghi chú và nút của bạn được đồng bộ với tài khoản.","Notes and nodes are kept in this browser only.":"Ghi chú và nút chỉ được lưu trong trình duyệt này.",
"Starting the viewer…":"Đang khởi động trình xem…","Loading the brain template (about 4 MB)…":"Đang tải ảnh mẫu não (khoảng 4 MB)…",
"The 3D viewer could not start in this browser (it needs WebGL2).":"Trình xem 3D không chạy được trên trình duyệt này (cần WebGL2).",
"intensity":"cường độ","Approximate MNI position":"Vị trí MNI gần đúng","(left side; the right side mirrors it)":"(bên trái; bên phải đối xứng)","(midline)":"(đường giữa)"
};
const KEY="nmap.lang";
const pick=()=>{let l=null;
 try{const p=new URLSearchParams(location.search).get("lang");if(p==="vi"||p==="en")return p}catch(e){}
 try{l=localStorage.getItem(KEY)}catch(e){}
 if(l==="vi"||l==="en")return l;
 const langs=(navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||""]);
 return langs.some(x=>/^vi\b/i.test(x))?"vi":"en"};

const I18N=window.I18N={lang:"en",t:s=>I18N.lang==="vi"&&VI_TEXT[s]!=null?VI_TEXT[s]:s};

/* remember the English as written in the page */
const statics=[...document.querySelectorAll("[data-i18n]")].map(el=>({el,k:el.dataset.i18n,en:el.innerHTML}));
const attrs=[];document.querySelectorAll("[data-i18n-attr]").forEach(el=>el.dataset.i18nAttr.split(";").forEach(p=>{const [a,k]=p.split("=");attrs.push({el,a,k,en:el.getAttribute(a)})}));
const N=window.NMAP,VI=N.VI||{N:{},E:{},DOM:{}};
const domEn=Object.assign({},N.DOM);
N.NODES.forEach(n=>{n._en={t:n.t,tt:n.tt,s:n.s,q:n.q}});
N.EDGES.forEach(e=>{e._en=e[1]});
const titleEn=document.title;

function apply(l){
 I18N.lang=l;const vi=l==="vi";
 document.documentElement.lang=l;
 document.title=vi?VI_TEXT[titleEn]||titleEn:titleEn;
 statics.forEach(s=>{const v=vi&&VI_KEYS[s.k]!=null?VI_KEYS[s.k]:s.en;if(s.el.innerHTML!==v)s.el.innerHTML=v});
 attrs.forEach(s=>s.el.setAttribute(s.a,vi&&VI_KEYS[s.k]!=null?VI_KEYS[s.k]:s.en));
 Object.keys(domEn).forEach(k=>{N.DOM[k]=vi&&VI.DOM[k]?VI.DOM[k]:domEn[k]});
 N.NODES.forEach(n=>Object.assign(n,n._en,vi&&VI.N[n.id]?VI.N[n.id]:{}));
 N.EDGES.forEach(e=>{e[1]=vi&&VI.E[e._en]?VI.E[e._en]:e._en});
 document.querySelectorAll("[data-lang]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.lang===l)));
}
I18N.set=function(l,save){
 if(l!=="vi"&&l!=="en"||l===I18N.lang)return;
 if(save!==false)try{localStorage.setItem(KEY,l)}catch(e){}
 const run=()=>{apply(l);dispatchEvent(new CustomEvent("langchange",{detail:l}))};
 const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
 if(document.startViewTransition&&!still)document.startViewTransition(run);else run();
};
apply(pick());
document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("[data-lang]");if(b)I18N.set(b.dataset.lang)});
})();
