import Head from 'next/head';
import { useState } from 'react';

// 印刷ベースのPDF生成（日本語完全対応）
async function generatePDF(result, selectedFws) {
  const a = result.analyses;
  const fw = [...selectedFws];
  const dt = new Date().toLocaleDateString('ja-JP',{year:'numeric',month:'long',day:'numeric'});
  const levelColor = (l) => l==='高'?'#f87171':l==='低'?'#00d4aa':'#f59e0b';

  const html = `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8">
<title>競合分析レポート - ${result.company}</title>
<style>
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;700&display=swap');
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'Noto Sans JP',sans-serif;background:#0a0a0f;color:#e8e8f0;padding:20px;font-size:12px}
.hdr{background:linear-gradient(135deg,#00a882,#007a60);padding:18px 22px;border-radius:8px;margin-bottom:16px;display:flex;justify-content:space-between;align-items:center}
.hdr-l .badge{font-size:9px;letter-spacing:.15em;color:#000;opacity:.7;margin-bottom:5px}
.hdr-l h1{font-size:18px;font-weight:700;color:#000}
.hdr-r{text-align:right;color:#000;font-size:11px}
.url-badge{display:inline-block;background:rgba(0,212,170,.15);border:1px solid rgba(0,212,170,.4);color:#00d4aa;font-size:10px;padding:2px 10px;border-radius:3px;margin-bottom:12px}
.sec{font-size:10px;font-weight:700;letter-spacing:.1em;padding:5px 11px;border-radius:4px;margin:14px 0 8px;border-left:3px solid}
.g3{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin-bottom:10px}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-bottom:10px}
.card{border-radius:7px;overflow:hidden}
.ch{padding:7px 11px;font-size:10px;font-weight:700}
.cb{padding:9px 11px;font-size:11px;line-height:1.75;color:#c8c8d8;background:#1a1a26}
.sl{padding:9px 11px;background:#1a1a26;list-style:none}
.sl li{font-size:11px;line-height:1.7;color:#c8c8d8;padding:3px 0;border-bottom:1px solid #2a2a3d}
.sl li:last-child{border-bottom:none}
.fr{display:flex;align-items:flex-start;gap:10px;background:#1a1a26;border:1px solid #2a2a3d;border-radius:7px;padding:9px 13px;margin-bottom:6px}
.fn{font-size:11px;font-weight:700;min-width:105px;color:#e8e8f0;padding-top:1px}
.fd{font-size:11px;color:#c8c8d8;line-height:1.65;flex:1}
.fl{font-size:11px;font-weight:700;padding:2px 9px;border-radius:3px;white-space:nowrap}
.sum{background:linear-gradient(135deg,rgba(0,212,170,.06),rgba(124,58,237,.06));border:1px solid rgba(0,212,170,.25);border-radius:8px;padding:14px 16px;margin-top:14px}
.sum-t{font-size:11px;font-weight:700;color:#00d4aa;margin-bottom:7px}
.sum-b{font-size:11px;line-height:1.85;color:#c8c8d8}
.ftr{margin-top:16px;padding-top:9px;border-top:1px solid #2a2a3d;display:flex;justify-content:space-between;font-size:9px;color:#6b6b85}
@media print{body{background:#0a0a0f!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}}
</style>
</head>
<body>
<div class="hdr">
  <div class="hdr-l"><div class="badge">AI MARKETING INTELLIGENCE</div><h1>競合分析レポート</h1></div>
  <div class="hdr-r"><div>${dt}</div><div style="font-size:13px;font-weight:700;margin-top:2px">${result.company}</div></div>
</div>
${result._urlLoaded ? '<div class="url-badge">🌐 公式HP情報を反映済み</div>' : ''}

${fw.includes('3c') && a?.['3c'] ? `
<div class="sec" style="color:#00d4aa;border-color:#00d4aa;background:rgba(0,212,170,.08)">3C分析</div>
<div class="g3">
${[{k:'customer',l:'👥 Customer（顧客）',c:'#00d4aa'},{k:'company',l:'🏢 Company（自社）',c:'#a78bfa'},{k:'competitor',l:'⚔️ Competitor（競合）',c:'#f59e0b'}].map(e=>`
<div class="card" style="border:1px solid ${e.c}40"><div class="ch" style="background:${e.c}20;color:${e.c}">${e.l}</div><div class="cb">${a['3c'][e.k]||''}</div></div>`).join('')}
</div>` : ''}

${fw.includes('4p') && a?.['4p'] ? `
<div class="sec" style="color:#a78bfa;border-color:#a78bfa;background:rgba(167,139,250,.08)">4P分析</div>
<div class="g2">
${[{k:'product',l:'📦 Product（製品）',c:'#00d4aa'},{k:'price',l:'💰 Price（価格）',c:'#f87171'},{k:'place',l:'🗺️ Place（流通）',c:'#a78bfa'},{k:'promotion',l:'📣 Promotion（販促）',c:'#f59e0b'}].map(e=>`
<div class="card" style="border:1px solid ${e.c}40"><div class="ch" style="background:${e.c}20;color:${e.c}">${e.l}</div><div class="cb">${a['4p'][e.k]||''}</div></div>`).join('')}
</div>` : ''}

${fw.includes('swot') && a?.['swot'] ? `
<div class="sec" style="color:#f59e0b;border-color:#f59e0b;background:rgba(245,158,11,.08)">SWOT分析</div>
<div class="g2">
${[{k:'strengths',l:'S — 強み',c:'#00d4aa'},{k:'weaknesses',l:'W — 弱み',c:'#f87171'},{k:'opportunities',l:'O — 機会',c:'#a78bfa'},{k:'threats',l:'T — 脅威',c:'#f59e0b'}].map(e=>`
<div class="card" style="border:1px solid ${e.c}40"><div class="ch" style="background:${e.c}20;color:${e.c};font-family:monospace">${e.l}</div><ul class="sl">${(a['swot'][e.k]||[]).map(i=>`<li>▸ ${i}</li>`).join('')}</ul></div>`).join('')}
</div>` : ''}

${fw.includes('5f') && a?.['5forces'] ? `
<div class="sec" style="color:#f87171;border-color:#f87171;background:rgba(248,113,113,.08)">5Forces分析</div>
${[{k:'rivalry',l:'⚔️ 既存競合の競争'},{k:'new_entry',l:'🚪 新規参入の脅威'},{k:'substitute',l:'🔄 代替品の脅威'},{k:'supplier',l:'🏭 供給者の交渉力'},{k:'buyer',l:'🛒 買い手の交渉力'}].map(({k,l})=>{
  const f=a['5forces'][k]; if(!f) return '';
  const col=levelColor(f.level);
  return `<div class="fr"><div class="fn">${l}</div><div class="fd">${f.desc||''}</div><div class="fl" style="background:${col}20;color:${col}">${f.level}</div></div>`;
}).join('')}` : ''}

${result.strategy_summary ? `
<div class="sum"><div class="sum-t">💡 総合戦略提言</div><div class="sum-b">${result.strategy_summary}</div></div>` : ''}

<div class="ftr"><span>AI Marketing Intelligence — ${result.company}</span><span>${dt}</span></div>
</body></html>`;

  const win = window.open('', '_blank');
  win.document.write(html);
  win.document.close();
  win.focus();
  setTimeout(() => { win.print(); }, 800);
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

        <div style={{textAlign:'center',marginBottom:48}}>
          <div style={{display:'inline-block',fontFamily:'monospace',fontSize:11,letterSpacing:'0.2em',color:'#00d4aa',background:'rgba(0,212,170,0.1)',border:'1px solid rgba(0,212,170,0.3)',padding:'4px 14px',borderRadius:2,marginBottom:16}}>
            AI MARKETING INTELLIGENCE
          </div>
          <h1 style={{fontSize:'clamp(28px,5vw,44px)',fontWeight:700,background:'linear-gradient(135deg,#fff 30%,#00d4aa 100%)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',backgroundClip:'text',marginBottom:12,lineHeight:1.2}}>
            競合分析ツール
          </h1>
          <p style={{color:'#6b6b85',fontSize:15}}>ビジネス情報を入力するだけで、AIが3C・4P・SWOT・5Forcesを自動分析</p>
        </div>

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
                <button key={fw.key} onClick={()=>toggleFw(fw.key)}
                  style={{padding:'7px 16px',borderRadius:5,fontSize:13,fontWeight:500,cursor:'pointer',border:selected.has(fw.key)?'1px solid #00d4aa':'1px solid #2a2a3d',background:selected.has(fw.key)?'rgba(0,212,170,0.15)':'#1a1a26',color:selected.has(fw.key)?'#00d4aa':'#6b6b85',fontFamily:'monospace'}}>
                  {fw.label}
                </button>
              ))}
            </div>
          </div>
          <button onClick={analyze} disabled={loading}
            style={{width:'100%',marginTop:24,padding:'14px',background:loading?'#2a2a3d':'linear-gradient(135deg,#00d4aa,#00a882)',border:'none',borderRadius:9,color:loading?'#6b6b85':'#000',fontFamily:'monospace',fontSize:14,fontWeight:700,letterSpacing:'0.1em',cursor:loading?'not-allowed':'pointer'}}>
            {loading?(loadStep||'処理中...'):'▶ AI分析を実行'}
          </button>
          {error&&<div style={{background:'rgba(239,68,68,0.1)',border:'1px solid rgba(239,68,68,0.3)',borderRadius:8,padding:'12px 16px',color:'#f87171',fontSize:13,marginTop:12}}>{error}</div>}
        </div>

        {loading&&(
          <div style={{textAlign:'center',padding:'48px 24px'}}>
            <div style={{fontSize:36,marginBottom:12}}>⚙️</div>
            <div style={{fontSize:15,color:'#00d4aa'}}>{loadStep}</div>
          </div>
        )}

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

            <div style={{display:'flex',borderBottom:'1px solid #2a2a3d',marginBottom:24,overflowX:'auto'}}>
              {FRAMEWORKS.filter(f=>selected.has(f.key)).map(f=>(
                <button key={f.key} onClick={()=>setActiveTab(f.key)}
                  style={{padding:'10px 22px',fontSize:13,cursor:'pointer',border:'none',background:'transparent',color:activeTab===f.key?'#00d4aa':'#6b6b85',borderBottom:activeTab===f.key?'2px solid #00d4aa':'2px solid transparent',marginBottom:-1,whiteSpace:'nowrap',fontFamily:'inherit',fontWeight:activeTab===f.key?700:400}}>
                  {f.label}
                </button>
              ))}
            </div>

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

const lbl = {display:'block',fontSize:11,color:'#6b6b85',letterSpacing:'0.05em',textTransform:'uppercase',marginBottom:5};
const inp = {width:'100%',background:'#1a1a26',border:'1px solid #2a2a3d',borderRadius:6,color:'#e8e8f0',fontSize:14,padding:'10px 14px',outline:'none',boxSizing:'border-box'};
const ta  = {width:'100%',background:'#1a1a26',border:'1px solid #2a2a3d',borderRadius:6,color:'#e8e8f0',fontSize:14,padding:'10px 14px',minHeight:75,resize:'vertical',outline:'none',boxSizing:'border-box',fontFamily:'inherit'};
