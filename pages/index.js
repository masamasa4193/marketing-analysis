import Head from 'next/head';
import { useState } from 'react';

// jsPDF動的ロード
async function loadJsPDF() {
  if (typeof window === 'undefined') return null;
  if (window.jspdf) return window.jspdf.jsPDF;
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
    s.onload = () => resolve(window.jspdf.jsPDF);
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

// PDF生成
async function generatePDF(result, selectedFws) {
  const jsPDF = await loadJsPDF();
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const W = 210, mg = 18, cW = W - mg * 2;
  let y = 0;

  const C = {
    bg: [10,10,15], surface: [18,18,26], surface2: [26,26,38],
    accent: [0,212,170], purple: [167,139,250], yellow: [245,158,11],
    red: [248,113,113], text: [232,232,240], muted: [107,107,133], border: [42,42,61],
  };

  const newPage = () => { doc.addPage(); y = 0; doc.setFillColor(...C.bg); doc.rect(0,0,210,297,'F'); };
  const chk = (n=20) => { if (y + n > 280) newPage(); };

  doc.setFillColor(...C.bg); doc.rect(0,0,210,297,'F');

  // ヘッダー
  doc.setFillColor(0,168,130); doc.rect(0,0,210,28,'F');
  doc.setFillColor(...C.accent); doc.rect(0,26,210,2,'F');
  doc.setFont('helvetica','bold'); doc.setFontSize(7);
  doc.setTextColor(10,10,15); doc.text('AI MARKETING INTELLIGENCE', mg, 10);
  doc.setFontSize(16); doc.text('競合分析レポート', mg, 20);
  const dt = new Date().toLocaleDateString('ja-JP',{year:'numeric',month:'long',day:'numeric'});
  doc.setFontSize(8); doc.text(dt, W-mg, 12, {align:'right'});
  doc.setFontSize(10); doc.text(result.company, W-mg, 21, {align:'right'});
  y = 36;

  if (result._urlLoaded) {
    doc.setFillColor(0,60,48); doc.roundedRect(mg,y,56,6,1,1,'F');
    doc.setTextColor(...C.accent); doc.setFontSize(7);
    doc.text('公式HP情報を反映済み', mg+3, y+4.2); y += 10;
  }

  const secTitle = (title, color=C.accent) => {
    chk(14);
    doc.setFillColor(...C.surface); doc.setDrawColor(...color); doc.setLineWidth(0.4);
    doc.roundedRect(mg,y,cW,8,1,1,'FD');
    doc.setFont('helvetica','bold'); doc.setFontSize(10);
    doc.setTextColor(...color); doc.text(title, mg+4, y+5.5); y += 11;
  };

  const a = result.analyses;
  const fw = [...selectedFws];

  // 3C
  if (fw.includes('3c') && a?.['3c']) {
    secTitle('3C分析', C.accent);
    const cw = (cW-6)/3;
    const entries = [
      {label:'Customer（顧客）', text:a['3c'].customer, col:C.accent},
      {label:'Company（自社）',  text:a['3c'].company,  col:C.purple},
      {label:'Competitor（競合）',text:a['3c'].competitor,col:C.yellow},
    ];
    const hs = entries.map(e => { const ls=doc.setFontSize(8)&&doc.splitTextToSize(e.text||'',cw-7); return ls.length*4.3+14; });
    const mh = Math.max(...hs);
    chk(mh+6);
    entries.forEach((e,i) => {
      const cx = mg+i*(cw+3);
      doc.setFillColor(...C.surface); doc.setDrawColor(...e.col); doc.setLineWidth(0.4);
      doc.roundedRect(cx,y,cw,mh,2,2,'FD');
      doc.setFillColor(e.col[0]*0.18|0, e.col[1]*0.18|0, e.col[2]*0.18|0);
      doc.roundedRect(cx,y,cw,7,2,2,'F'); doc.rect(cx,y+3,cw,4,'F');
      doc.setFont('helvetica','bold'); doc.setFontSize(7); doc.setTextColor(...e.col);
      doc.text(e.label, cx+3, y+5);
      doc.setFont('helvetica','normal'); doc.setFontSize(8); doc.setTextColor(...C.text);
      doc.text(doc.splitTextToSize(e.text||'',cw-6), cx+3, y+12);
    });
    y += mh+6;
  }

  // 4P
  if (fw.includes('4p') && a?.['4p']) {
    chk(10); secTitle('4P分析', C.purple);
    const pw = (cW-4)/2;
    const rows = [
      [{label:'Product（製品）',text:a['4p'].product,col:C.accent},{label:'Price（価格）',text:a['4p'].price,col:C.red}],
      [{label:'Place（流通）',  text:a['4p'].place,  col:C.purple},{label:'Promotion（販促）',text:a['4p'].promotion,col:C.yellow}],
    ];
    rows.forEach(row => {
      const hs = row.map(e => { const ls=doc.setFontSize(8)&&doc.splitTextToSize(e.text||'',pw-8); return ls.length*4.3+14; });
      const mh = Math.max(...hs); chk(mh+6);
      row.forEach((e,i) => {
        const cx = mg+i*(pw+4);
        doc.setFillColor(...C.surface); doc.setDrawColor(...e.col); doc.setLineWidth(0.4);
        doc.roundedRect(cx,y,pw,mh,2,2,'FD');
        doc.setFillColor(e.col[0]*0.18|0, e.col[1]*0.18|0, e.col[2]*0.18|0);
        doc.roundedRect(cx,y,pw,7,2,2,'F'); doc.rect(cx,y+3,pw,4,'F');
        doc.setFont('helvetica','bold'); doc.setFontSize(8); doc.setTextColor(...e.col); doc.text(e.label,cx+4,y+5);
        doc.setFont('helvetica','normal'); doc.setFontSize(8); doc.setTextColor(...C.text);
        doc.text(doc.splitTextToSize(e.text||'',pw-8),cx+4,y+12);
      });
      y += mh+5;
    });
  }

  // SWOT
  if (fw.includes('swot') && a?.['swot']) {
    chk(10); secTitle('SWOT分析', C.yellow);
    const sw = (cW-4)/2;
    const rows = [
      [{label:'S — 強み',items:a['swot'].strengths,col:C.accent},{label:'W — 弱み',items:a['swot'].weaknesses,col:C.red}],
      [{label:'O — 機会',items:a['swot'].opportunities,col:C.purple},{label:'T — 脅威',items:a['swot'].threats,col:C.yellow}],
    ];
    rows.forEach(row => {
      const hs = row.map(e => (e.items?.length||0)*5.5+14);
      const mh = Math.max(...hs,20); chk(mh+6);
      row.forEach((e,i) => {
        const cx = mg+i*(sw+4);
        doc.setFillColor(...C.surface); doc.setDrawColor(...e.col); doc.setLineWidth(0.4);
        doc.roundedRect(cx,y,sw,mh,2,2,'FD');
        doc.setFillColor(e.col[0]*0.18|0, e.col[1]*0.18|0, e.col[2]*0.18|0);
        doc.roundedRect(cx,y,sw,7,2,2,'F'); doc.rect(cx,y+3,sw,4,'F');
        doc.setFont('helvetica','bold'); doc.setFontSize(8); doc.setTextColor(...e.col); doc.text(e.label,cx+4,y+5);
        (e.items||[]).forEach((item,j) => {
          doc.setFont('helvetica','normal'); doc.setFontSize(8); doc.setTextColor(...C.text);
          const t = item.length>28 ? item.slice(0,26)+'…' : item;
          doc.text(`> ${t}`, cx+4, y+11+j*5.5);
          if (j<(e.items.length-1)) { doc.setDrawColor(...C.border); doc.setLineWidth(0.15); doc.line(cx+3,y+13.5+j*5.5,cx+sw-3,y+13.5+j*5.5); }
        });
      });
      y += mh+5;
    });
  }

  // 5Forces
  if (fw.includes('5f') && a?.['5forces']) {
    chk(10); secTitle('5Forces分析', C.red);
    [{key:'rivalry',label:'既存競合の競争'},{key:'new_entry',label:'新規参入の脅威'},{key:'substitute',label:'代替品の脅威'},{key:'supplier',label:'供給者の交渉力'},{key:'buyer',label:'買い手の交渉力'}]
      .forEach(({key,label}) => {
        const f = a['5forces'][key]; if (!f) return;
        const col = f.level==='高'?C.red:f.level==='低'?C.accent:C.yellow;
        const ls = doc.setFontSize(8)&&doc.splitTextToSize(f.desc||'',cW-48);
        const rh = ls.length*4.5+10; chk(rh+4);
        doc.setFillColor(...C.surface); doc.setDrawColor(...C.border); doc.setLineWidth(0.3);
        doc.roundedRect(mg,y,cW,rh,2,2,'FD');
        doc.setFont('helvetica','bold'); doc.setFontSize(8); doc.setTextColor(...C.text);
        doc.text(label, mg+3, y+rh/2+1.5);
        doc.setFont('helvetica','normal'); doc.setFontSize(8); doc.setTextColor(180,180,200);
        doc.text(ls, mg+42, y+5.5);
        doc.setFillColor(col[0]*0.2|0, col[1]*0.2|0, col[2]*0.2|0);
        doc.roundedRect(W-mg-14,y+rh/2-4,13,7,1,1,'F');
        doc.setFont('helvetica','bold'); doc.setFontSize(9); doc.setTextColor(...col);
        doc.text(f.level, W-mg-7.5, y+rh/2+1.5, {align:'center'});
        y += rh+3;
      });
  }

  // 総合提言
  if (result.strategy_summary) {
    chk(24); y += 3;
    const sl = doc.setFontSize(8.5)&&doc.splitTextToSize(result.strategy_summary, cW-10);
    const sh = sl.length*5+16;
    doc.setFillColor(0,40,32); doc.setDrawColor(...C.accent); doc.setLineWidth(0.5);
    doc.roundedRect(mg,y,cW,sh,2,2,'FD');
    doc.setFont('helvetica','bold'); doc.setFontSize(9); doc.setTextColor(...C.accent);
    doc.text('総合戦略提言', mg+4, y+7);
    doc.setFont('helvetica','normal'); doc.setFontSize(8.5); doc.setTextColor(...C.text);
    doc.text(sl, mg+4, y+14);
  }

  // フッター
  const tp = doc.getNumberOfPages();
  for (let i=1; i<=tp; i++) {
    doc.setPage(i);
    doc.setFillColor(...C.surface2); doc.rect(0,289,210,8,'F');
    doc.setFont('helvetica','normal'); doc.setFontSize(7); doc.setTextColor(...C.muted);
    doc.text(`AI Marketing Intelligence — ${result.company}`, mg, 294);
    doc.text(`${i} / ${tp}`, W-mg, 294, {align:'right'});
  }

  const fname = `marketing-analysis-${result.company}-${new Date().toISOString().slice(0,10)}.pdf`;
  doc.save(fname);
}

const FRAMEWORKS = [
  {key:'3c', label:'3C分析'},
  {key:'4p', label:'4P分析'},
  {key:'swot', label:'SWOT分析'},
  {key:'5f', label:'5Forces'},
];

const COLORS = {
  '3c':  {customer:'#00d4aa', company:'#a78bfa', competitor:'#f59e0b'},
  '4p':  {product:'#00d4aa', price:'#f87171', place:'#a78bfa', promotion:'#f59e0b'},
  swot:  {strengths:'#00d4aa', weaknesses:'#f87171', opportunities:'#a78bfa', threats:'#f59e0b'},
  forces:{low:'#00d4aa', mid:'#f59e0b', high:'#f87171'},
};

function levelColor(l) {
  if (l==='高') return COLORS.forces.high;
  if (l==='低') return COLORS.forces.low;
  return COLORS.forces.mid;
}

export default function Home() {
  const [form, setForm] = useState({company:'', industry:'', url:'', strengths:'', competitors:'', target:''});
  const [selected, setSelected] = useState(new Set(['3c','4p','swot','5f']));
  const [loading, setLoading]   = useState(false);
  const [loadStep, setLoadStep] = useState('');
  const [error, setError]       = useState('');
  const [result, setResult]     = useState(null);
  const [activeTab, setActiveTab] = useState('3c');
  const [pdfBusy, setPdfBusy]   = useState(false);

  const upd = (k,v) => setForm(f=>({...f,[k]:v}));
  const toggleFw = k => setSelected(p=>{ const n=new Set(p); n.has(k)?n.delete(k):n.add(k); return n; });

  const analyze = async () => {
    setError('');
    if (!form.company||!form.industry) { setError('「自社名」と「業種」は必須です。'); return; }
    if (selected.size===0) { setError('フレームワークを1つ以上選択してください。'); return; }

    setLoading(true); setResult(null);
    let urlContent = '';

    try {
      if (form.url.trim()) {
        setLoadStep('🌐 HPを読み込み中...');
        try {
          const r = await fetch('/api/fetch-url', {
            method:'POST', headers:{'Content-Type':'application/json'},
            body: JSON.stringify({url: form.url.trim()}),
          });
          const d = await r.json();
          if (d.content) urlContent = d.content;
        } catch {}
      }

      setLoadStep('🧠 AIが分析中...');
      const r = await fetch('/api/analyze', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({
          company: form.company, industry: form.industry,
          strengths: form.strengths, competitors: form.competitors, target: form.target,
          urlContent, frameworks: [...selected],
        }),
      });
      const data = await r.json();
      if (data.error) throw new Error(data.error);

      data._urlLoaded = !!urlContent;
      setResult(data);
      const first = FRAMEWORKS.find(f=>selected.has(f.key));
      if (first) setActiveTab(first.key);
    } catch(e) {
      setError(`エラー: ${e.message}`);
    } finally {
      setLoading(false); setLoadStep('');
    }
  };

  const dlPdf = async () => {
    if (!result) return;
    setPdfBusy(true);
    try { await generatePDF(result, selected); }
    catch(e) { alert('PDF生成エラー: '+e.message); }
    finally { setPdfBusy(false); }
  };

  const a = result?.analyses;

  return (
    <>
      <Head>
        <title>競合分析ツール | AI Marketing Intelligence</title>
        <meta name="description" content="3C・4P・SWOT・5Forces分析をAIが自動生成。競合調査をスピーディーに。" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@300;400;500;700&display=swap" rel="stylesheet" />
      </Head>

      <div style={{position:'relative',zIndex:1,maxWidth:920,margin:'0 auto',padding:'40px 20px 100px'}}>

        {/* ヘッダー */}
        <div style={{textAlign:'center',marginBottom:48}}>
          <div style={{display:'inline-block',fontFamily:'monospace',fontSize:11,letterSpacing:'0.2em',color:'#00d4aa',background:'rgba(0,212,170,0.1)',border:'1px solid rgba(0,212,170,0.3)',padding:'4px 14px',borderRadius:2,marginBottom:16}}>
            AI MARKETING INTELLIGENCE
          </div>
          <h1 style={{fontSize:'clamp(28px,5vw,44px)',fontWeight:700,background:'linear-gradient(135deg,#fff 30%,#00d4aa 100%)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',backgroundClip:'text',marginBottom:12,lineHeight:1.2}}>
            競合分析ツール
          </h1>
          <p style={{color:'#6b6b85',fontSize:15}}>
            ビジネス情報を入力するだけで、AIが3C・4P・SWOT・5Forcesを自動分析
          </p>
        </div>

        {/* 入力フォーム */}
        <div style={{background:'#12121a',border:'1px solid #2a2a3d',borderRadius:14,padding:'32px',marginBottom:28}}>
          <div style={{fontFamily:'monospace',fontSize:13,letterSpacing:'0.1em',color:'#00d4aa',marginBottom:24}}>// ビジネス情報を入力</div>

          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
            <div>
              <label style={lbl}>自社名・サービス名 *</label>
              <input style={inp} placeholder="例：Reverse Air（エアコン清掃）" value={form.company} onChange={e=>upd('company',e.target.value)} />
            </div>
            <div>
              <label style={lbl}>業種・カテゴリ *</label>
              <input style={inp} placeholder="例：家電クリーニングサービス" value={form.industry} onChange={e=>upd('industry',e.target.value)} />
            </div>
          </div>

          {/* URL */}
          <div style={{background:'rgba(0,212,170,0.04)',border:'1px solid rgba(0,212,170,0.2)',borderRadius:9,padding:'16px',marginTop:16}}>
            <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:8}}>
              <span>🌐</span>
              <span style={{fontSize:11,color:'#00d4aa',letterSpacing:'0.08em',textTransform:'uppercase',fontWeight:700}}>公式HP URL</span>
              <span style={{fontSize:11,color:'#6b6b85',background:'#1a1a26',border:'1px solid #2a2a3d',borderRadius:3,padding:'1px 7px'}}>任意</span>
            </div>
            <input style={{...inp,fontFamily:'monospace',border:'1px solid rgba(0,212,170,0.35)'}}
              placeholder="https://example.com" value={form.url} onChange={e=>upd('url',e.target.value)} />
            <div style={{fontSize:12,color:'#6b6b85',marginTop:7}}>URLを入力するとAIがHPを読み込み、より精度の高い分析を行います</div>
          </div>

          <div style={{marginTop:16}}>
            <label style={lbl}>自社の強み・特徴</label>
            <textarea style={ta} placeholder="例：長野県内での実績多数、出張対応、即日対応可能、リーズナブルな価格" value={form.strengths} onChange={e=>upd('strengths',e.target.value)} />
          </div>
          <div style={{marginTop:16}}>
            <label style={lbl}>主な競合（名前や特徴）</label>
            <textarea style={ta} placeholder="例：ダスキン・おそうじ本舗など大手チェーン、地元の個人業者など" value={form.competitors} onChange={e=>upd('competitors',e.target.value)} />
          </div>
          <div style={{marginTop:16}}>
            <label style={lbl}>ターゲット顧客</label>
            <input style={inp} placeholder="例：長野県の30〜60代の一般家庭、アレルギー・衛生意識の高い家族" value={form.target} onChange={e=>upd('target',e.target.value)} />
          </div>
          <div style={{marginTop:16}}>
            <label style={lbl}>分析するフレームワーク</label>
            <div style={{display:'flex',flexWrap:'wrap',gap:8,marginTop:6}}>
              {FRAMEWORKS.map(fw=>(
                <button key={fw.key}
                  onClick={()=>toggleFw(fw.key)}
                  style={{padding:'7px 16px',borderRadius:5,fontSize:13,fontWeight:500,cursor:'pointer',border:selected.has(fw.key)?'1px solid #00d4aa':'1px solid #2a2a3d',background:selected.has(fw.key)?'rgba(0,212,170,0.15)':'#1a1a26',color:selected.has(fw.key)?'#00d4aa':'#6b6b85',fontFamily:'monospace',transition:'all 0.15s'}}>
                  {fw.label}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={analyze} disabled={loading}
            style={{width:'100%',marginTop:24,padding:'14px',background:loading?'#2a2a3d':'linear-gradient(135deg,#00d4aa,#00a882)',border:'none',borderRadius:9,color:loading?'#6b6b85':'#000',fontFamily:'monospace',fontSize:14,fontWeight:700,letterSpacing:'0.1em',cursor:loading?'not-allowed':'pointer',transition:'all 0.2s'}}>
            {loading?(loadStep||'処理中...'):'▶ AI分析を実行'}
          </button>
          {error&&<div style={{background:'rgba(239,68,68,0.1)',border:'1px solid rgba(239,68,68,0.3)',borderRadius:8,padding:'12px 16px',color:'#f87171',fontSize:13,marginTop:12}}>{error}</div>}
        </div>

        {/* ローディング */}
        {loading&&(
          <div style={{textAlign:'center',padding:'48px 24px'}}>
            <div style={{fontSize:36,marginBottom:12}}>⚙️</div>
            <div style={{fontSize:15,color:'#00d4aa'}}>{loadStep}</div>
          </div>
        )}

        {/* 結果 */}
        {result&&(
          <div style={{background:'#12121a',border:'1px solid #2a2a3d',borderRadius:14,padding:'32px'}}>
            <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',marginBottom:12,flexWrap:'wrap',gap:12}}>
              <div>
                <h2 style={{fontSize:22,fontWeight:700,marginBottom:6}}>{result.company} — 分析結果</h2>
                {result._urlLoaded&&(
                  <span style={{display:'inline-flex',alignItems:'center',gap:6,background:'rgba(0,212,170,0.1)',border:'1px solid rgba(0,212,170,0.3)',borderRadius:4,padding:'3px 10px',fontSize:12,color:'#00d4aa'}}>
                    🌐 公式HP情報を反映済み
                  </span>
                )}
              </div>
              <button onClick={dlPdf} disabled={pdfBusy}
                style={{padding:'10px 20px',background:'transparent',border:pdfBusy?'1px solid #2a2a3d':'1px solid rgba(0,212,170,0.5)',borderRadius:8,color:pdfBusy?'#6b6b85':'#00d4aa',fontFamily:'monospace',fontSize:13,fontWeight:700,cursor:pdfBusy?'not-allowed':'pointer',display:'flex',alignItems:'center',gap:7,whiteSpace:'nowrap'}}>
                {pdfBusy?'⏳ 生成中...':'📄 PDFダウンロード'}
              </button>
            </div>

            {/* タブ */}
            <div style={{display:'flex',borderBottom:'1px solid #2a2a3d',marginBottom:24,overflowX:'auto'}}>
              {FRAMEWORKS.filter(f=>selected.has(f.key)).map(f=>(
                <button key={f.key} onClick={()=>setActiveTab(f.key)}
                  style={{padding:'10px 22px',fontSize:13,cursor:'pointer',border:'none',background:'transparent',color:activeTab===f.key?'#00d4aa':'#6b6b85',borderBottom:activeTab===f.key?'2px solid #00d4aa':'2px solid transparent',marginBottom:-1,whiteSpace:'nowrap',fontFamily:'inherit',fontWeight:activeTab===f.key?700:400}}>
                  {f.label}
                </button>
              ))}
            </div>

            {/* 3C */}
            {activeTab==='3c'&&a?.['3c']&&(
              <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:14}}>
                {[{key:'customer',label:'👥 Customer（顧客）',color:COLORS['3c'].customer},{key:'company',label:'🏢 Company（自社）',color:COLORS['3c'].company},{key:'competitor',label:'⚔️ Competitor（競合）',color:COLORS['3c'].competitor}]
                  .map(({key,label,color})=>(
                  <div key={key} style={{background:'#1a1a26',border:`1px solid ${color}40`,borderRadius:10,overflow:'hidden'}}>
                    <div style={{padding:'11px 15px',background:`${color}18`,color,fontSize:13,fontWeight:700}}>{label}</div>
                    <div style={{padding:'14px 15px',fontSize:13,lineHeight:1.8,color:'#c8c8d8'}}>{a['3c'][key]}</div>
                  </div>
                ))}
              </div>
            )}

            {/* 4P */}
            {activeTab==='4p'&&a?.['4p']&&(
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14}}>
                {[{key:'product',label:'📦 Product（製品）',color:COLORS['4p'].product},{key:'price',label:'💰 Price（価格）',color:COLORS['4p'].price},{key:'place',label:'🗺️ Place（流通）',color:COLORS['4p'].place},{key:'promotion',label:'📣 Promotion（販促）',color:COLORS['4p'].promotion}]
                  .map(({key,label,color})=>(
                  <div key={key} style={{background:'#1a1a26',border:`1px solid ${color}40`,borderRadius:10,overflow:'hidden'}}>
                    <div style={{padding:'11px 15px',background:`${color}18`,color,fontSize:13,fontWeight:700}}>{label}</div>
                    <div style={{padding:'14px 15px',fontSize:13,lineHeight:1.8,color:'#c8c8d8'}}>{a['4p'][key]}</div>
                  </div>
                ))}
              </div>
            )}

            {/* SWOT */}
            {activeTab==='swot'&&a?.['swot']&&(
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14}}>
                {[{key:'strengths',label:'S — 強み',color:COLORS.swot.strengths},{key:'weaknesses',label:'W — 弱み',color:COLORS.swot.weaknesses},{key:'opportunities',label:'O — 機会',color:COLORS.swot.opportunities},{key:'threats',label:'T — 脅威',color:COLORS.swot.threats}]
                  .map(({key,label,color})=>(
                  <div key={key} style={{background:'#1a1a26',border:`1px solid ${color}40`,borderRadius:10,overflow:'hidden'}}>
                    <div style={{padding:'11px 15px',background:`${color}18`,color,fontSize:13,fontWeight:700,fontFamily:'monospace'}}>{label}</div>
                    <ul style={{padding:'12px 15px',margin:0}}>
                      {a['swot'][key]?.map((item,i,arr)=>(
                        <li key={i} style={{fontSize:13,lineHeight:1.75,color:'#c8c8d8',padding:'5px 0',borderBottom:i===arr.length-1?'none':'1px solid #2a2a3d',listStyle:'none'}}>▸ {item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            {/* 5Forces */}
            {activeTab==='5f'&&a?.['5forces']&&(
              <div>
                {[{key:'rivalry',label:'⚔️ 既存競合の競争'},{key:'new_entry',label:'🚪 新規参入の脅威'},{key:'substitute',label:'🔄 代替品の脅威'},{key:'supplier',label:'🏭 供給者の交渉力'},{key:'buyer',label:'🛒 買い手の交渉力'}]
                  .map(({key,label})=>{
                    const f=a['5forces'][key]; if(!f) return null;
                    const col=levelColor(f.level);
                    return(
                      <div key={key} style={{background:'#1a1a26',border:'1px solid #2a2a3d',borderRadius:10,padding:'15px 18px',display:'flex',alignItems:'flex-start',gap:14,marginBottom:10}}>
                        <div style={{fontSize:13,fontWeight:700,minWidth:130,paddingTop:2}}>{label}</div>
                        <div style={{fontSize:13,color:'#c8c8d8',lineHeight:1.7,flex:1}}>{f.desc}</div>
                        <div style={{fontSize:12,fontFamily:'monospace',fontWeight:700,padding:'3px 10px',borderRadius:4,background:`${col}20`,color:col,whiteSpace:'nowrap'}}>{f.level}</div>
                      </div>
                    );
                  })}
              </div>
            )}

            {/* 総合提言 */}
            <div style={{background:'linear-gradient(135deg,rgba(0,212,170,0.05),rgba(124,58,237,0.05))',border:'1px solid rgba(0,212,170,0.2)',borderRadius:10,padding:'22px 24px',marginTop:24}}>
              <div style={{fontSize:14,fontWeight:700,color:'#00d4aa',marginBottom:10}}>💡 総合戦略提言</div>
              <p style={{fontSize:14,lineHeight:1.9,color:'#c8c8d8'}}>{result.strategy_summary}</p>
            </div>

            <div style={{marginTop:20,display:'flex',justifyContent:'flex-end'}}>
              <button onClick={dlPdf} disabled={pdfBusy}
                style={{padding:'10px 20px',background:'transparent',border:pdfBusy?'1px solid #2a2a3d':'1px solid rgba(0,212,170,0.5)',borderRadius:8,color:pdfBusy?'#6b6b85':'#00d4aa',fontFamily:'monospace',fontSize:13,fontWeight:700,cursor:pdfBusy?'not-allowed':'pointer',display:'flex',alignItems:'center',gap:7}}>
                {pdfBusy?'⏳ 生成中...':'📄 PDFダウンロード'}
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

// 共通スタイル
const lbl = {display:'block',fontSize:11,color:'#6b6b85',letterSpacing:'0.05em',textTransform:'uppercase',marginBottom:5};
const inp = {width:'100%',background:'#1a1a26',border:'1px solid #2a2a3d',borderRadius:6,color:'#e8e8f0',fontSize:14,padding:'10px 14px',outline:'none',boxSizing:'border-box'};
const ta  = {width:'100%',background:'#1a1a26',border:'1px solid #2a2a3d',borderRadius:6,color:'#e8e8f0',fontSize:14,padding:'10px 14px',minHeight:75,resize:'vertical',outline:'none',boxSizing:'border-box',fontFamily:'inherit'};
