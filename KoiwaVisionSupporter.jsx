import { useState } from "react";
import { TreePine, Sparkles, Send, Loader2, Target, RefreshCw, ChevronRight, Leaf, BookOpen, Info } from "lucide-react";

const VERSION = "Ver3.0 (Gemini Powered)";
// ※注意: セキュリティのため、Vercel等の環境変数（NEXT_PUBLIC_GEMINI_KEYなど）に設定することを推奨します
const GEMINI_API_KEY = process.env.NEXT_PUBLIC_GEMINI_KEY;

export default function KoiwaVisionSupporter() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [loginError, setLoginError] = useState("");
  const [view, setView] = useState("home");
  const [userRole, setUserRole] = useState("");
  const [aiResponse, setAiResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [dailyAction, setDailyAction] = useState("");

  const visionContext = `
【小岩金網株式会社 ビジョン・ミッション全体像】
ビジョン：「金網で環境との共生を創造し、持続可能な社会への貢献を果たす」
MISSION 1：環境との共生（リサイクル・省エネ・ペーパーレス）
MISSION 2：持続可能な社会への貢献（インフラ構築・防災・減災）
MISSION 3：金網産業の技術力向上（営業・製網・施工・設計・DX）
MISSION 4：顧客・社員満足度の向上（誇り・希望・責任・人材投資）
数値目標：売上高110億円以上 / 営業損益率3.0%以上
行動指針：ゼロ災害・ゼロクレーム、コスト1%低減、技術承継、社会のデザイン
  `;

  const handleLogin = () => {
    // パスワードは以前のものを踏襲
    if (passwordInput === "5101") { setIsAuthenticated(true); setLoginError(""); }
    else setLoginError("パスワードが正しくありません");
  };

  // Gemini API を呼び出す共通関数
  const fetchGemini = async (prompt, systemPrompt) => {
    // 無料で使える Gemini 1.5 Flash モデルを使用
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;
    
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `以下の背景情報を踏まえて回答してください。\n\n【会社情報】\n${visionContext}\n\n【指示】\n${systemPrompt}\n\n【ユーザーの入力】\n${prompt}`
          }]
        }],
        generationConfig: {
          maxOutputTokens: 1000,
          temperature: 0.7,
        }
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || "Gemini API error");
    }
    const data = await response.json();
    return data.candidates[0].content.parts[0].text;
  };

  const getConsultation = async () => {
    if (!userRole.trim()) return;
    setLoading(true);
    const systemPrompt = `あなたは小岩金網株式会社の社内ビジョン・サポーターです。
社員が自分の業務とビジョンのつながりを実感できるよう、以下の形式で温かくアドバイスしてください。
① 貢献の断言（「あなたの仕事は〜という形でビジョンに貢献しています！」）
② 関連ミッションの明示
③ 具体的な3つのアクション（【アクション1】【アクション2】【アクション3】）
④ 社会的意義の締めくくり（社長メッセージの精神を込めて）
600文字以内で、親しみやすい口調で回答してください。`;

    try {
      const res = await fetchGemini(`私の担当は「${userRole}」です。会社の新ビジョン実現のために、日常業務でできることを教えてください。`, systemPrompt);
      setAiResponse(res);
    } catch (e) { 
      console.error(e);
      setAiResponse("申し訳ありません。現在接続が不安定です。APIキーの設定を確認してください。"); 
    }
    finally { setLoading(false); }
  };

  const getDailyAction = async () => {
    setLoading(true);
    const systemPrompt = `小岩金網のAIメンターとして、今日の実践アクションを1つ提案してください。50文字以内の1文で、全職種に共通する「〜しましょう！」という前向きな内容にしてください。`;
    try {
      const res = await fetchGemini("今日のアクションを1つ教えて。", systemPrompt);
      setDailyAction(res);
    } catch { 
      setDailyAction("今日の仕事で、「次の人のため」を一つ意識してみましょう！"); 
    }
    finally { setLoading(false); }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-50 flex justify-center items-center p-4">
        <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl p-8 border border-slate-100">
          <div className="text-center mb-8">
            <div className="bg-emerald-800 text-white p-4 rounded-2xl inline-block mb-4"><TreePine size={48} /></div>
            <h1 className="text-2xl font-bold text-slate-900 mb-1">小岩金網株式会社</h1>
            <p className="text-sm text-slate-500 mb-2">Vision Supporter</p>
            <span className="inline-block bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold px-3 py-1 rounded-full tracking-widest">{VERSION}</span>
          </div>
          <div className="space-y-4">
            <input type="password" value={passwordInput} onChange={(e) => setPasswordInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleLogin()} placeholder="パスワードを入力" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 transition-all" autoFocus />
            {loginError && <div className="text-xs text-red-700 text-center bg-red-50 p-2 rounded-lg">{loginError}</div>}
            <button onClick={handleLogin} className="w-full p-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 font-bold transition-all shadow-md">ログイン</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex justify-center py-0 md:py-10 font-sans">
      <div className="w-full max-w-md bg-white min-h-screen md:min-h-[700px] md:rounded-[40px] md:shadow-2xl overflow-hidden flex flex-col border border-slate-100">
        <header className="p-6 flex items-center justify-between border-b border-slate-50 bg-white sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <div className="bg-emerald-800 text-white p-1.5 rounded-lg"><TreePine size={20} /></div>
            <div>
                <h1 className="text-sm font-bold text-slate-900">小岩金網株式会社</h1>
                <p className="text-[8px] text-slate-400 tracking-widest uppercase">AI Vision Assistant</p>
            </div>
          </div>
          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">{VERSION}</span>
        </header>

        <main className="flex-grow p-6 overflow-y-auto">
          {view === "home" && (
            <div className="flex flex-col gap-6">
              <div className="bg-emerald-800 p-8 rounded-3xl text-white shadow-lg relative overflow-hidden">
                <div className="absolute top-[-10px] right-[-10px] opacity-10"><TreePine size={120} /></div>
                <h2 className="text-xs font-bold tracking-widest opacity-80 mb-2 uppercase">New Vision 2025</h2>
                <p className="text-xl font-bold leading-tight mb-4">環境との共生を創造し、<br />持続可能な社会への貢献を</p>
                <div className="w-12 h-1 bg-emerald-400 rounded-full"></div>
              </div>
              
              <div className="grid grid-cols-1 gap-4">
                <button onClick={() => setView("consultant")} className="flex items-center justify-between bg-white p-5 rounded-2xl shadow-sm border border-slate-100 hover:border-emerald-500 hover:bg-emerald-50 transition-all text-left group">
                  <div className="flex items-center gap-4">
                    <div className="bg-emerald-100 p-3 rounded-xl text-emerald-700 group-hover:scale-110 transition-transform"><Sparkles size={24} /></div>
                    <div><p className="font-bold text-slate-800">AIミッション・コンサル</p><p className="text-[10px] text-slate-400">業務とビジョンを繋げるヒント</p></div>
                  </div>
                  <ChevronRight className="text-slate-300" />
                </button>
                
                <button onClick={() => { setView("daily"); getDailyAction(); }} className="flex items-center justify-between bg-white p-5 rounded-2xl shadow-sm border border-slate-100 hover:border-amber-500 hover:bg-amber-50 transition-all text-left group">
                  <div className="flex items-center gap-4">
                    <div className="bg-amber-100 p-3 rounded-xl text-amber-700 group-hover:scale-110 transition-transform"><Leaf size={24} /></div>
                    <div><p className="font-bold text-slate-800">今日のアクション</p><p className="text-[10px] text-slate-400">AIが提案する小さな一歩</p></div>
                  </div>
                  <ChevronRight className="text-slate-300" />
                </button>
                
                <button onClick={() => setView("card")} className="flex items-center justify-between bg-white p-5 rounded-2xl shadow-sm border border-slate-100 hover:border-blue-500 hover:bg-blue-50 transition-all text-left group">
                  <div className="flex items-center gap-4">
                    <div className="bg-blue-100 p-3 rounded-xl text-blue-700 group-hover:scale-110 transition-transform"><Target size={24} /></div>
                    <div><p className="font-bold text-slate-800">ビジョン・経営目標</p><p className="text-[10px] text-slate-400">会社の目指す姿を確認</p></div>
                  </div>
                  <ChevronRight className="text-slate-300" />
                </button>
              </div>
            </div>
          )}

          {view === "consultant" && (
            <div className="flex flex-col gap-6 animate-in fade-in duration-300">
              <div className="flex items-center gap-2 text-slate-800">
                <button onClick={() => setView("home")} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><RefreshCw size={20} className="text-slate-400" /></button>
                <h2 className="font-bold text-lg">AIミッション・コンサル</h2>
              </div>
              <div className="flex gap-2">
                <input type="text" value={userRole} onChange={(e) => setUserRole(e.target.value)} onKeyDown={(e) => e.key === "Enter" && !loading && getConsultation()} placeholder="例：経理事務、製造、営業..." className="flex-grow p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all" />
                <button onClick={getConsultation} disabled={loading || !userRole.trim()} className="p-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 disabled:opacity-50 shadow-md">
                  {loading ? <Loader2 className="animate-spin" size={24} /> : <Send size={24} />}
                </button>
              </div>
              {aiResponse && !loading && (
                <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-100 shadow-inner">
                  <div className="flex items-center gap-2 text-emerald-800 font-bold mb-3"><Sparkles size={18} /><span>あなたへのメッセージ</span></div>
                  <div className="text-slate-700 text-sm leading-relaxed whitespace-pre-wrap">{aiResponse}</div>
                </div>
              )}
            </div>
          )}

          {view === "daily" && (
            <div className="flex flex-col gap-6 animate-in slide-in-from-bottom-4 duration-300">
              <div className="flex items-center gap-2 text-slate-800">
                <button onClick={() => setView("home")} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><RefreshCw size={20} className="text-slate-400" /></button>
                <h2 className="font-bold text-lg">今日のアクション</h2>
              </div>
              <div className="bg-amber-50 p-10 rounded-3xl border-2 border-dashed border-amber-200 text-center flex flex-col items-center">
                {loading ? (
                    <div className="flex flex-col items-center gap-4">
                        <Loader2 className="animate-spin text-amber-500" size={40} />
                        <p className="text-sm text-amber-600">考え中...</p>
                    </div>
                ) : (
                    <>
                        <div className="bg-white p-4 rounded-full shadow-sm mb-6 text-amber-500"><Leaf size={40} /></div>
                        <p className="text-amber-900 font-bold text-lg leading-relaxed italic">「{dailyAction}」</p>
                    </>
                )}
              </div>
              <button onClick={getDailyAction} disabled={loading} className="mx-auto text-xs font-bold text-amber-600 border-b border-amber-200 hover:text-amber-800">別のアクションを見る</button>
            </div>
          )}

          {view === "card" && (
            <div className="flex flex-col gap-4 animate-in fade-in duration-300">
              <div className="flex items-center gap-2 text-slate-800 mb-2">
                <button onClick={() => setView("home")} className="p-2 hover:bg-slate-100 rounded-full"><RefreshCw size={20} className="text-slate-400" /></button>
                <h2 className="font-bold text-lg">経営目標・指針</h2>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <h3 className="font-bold text-emerald-800 mb-4 flex items-center gap-2"><Target size={16} /> 2025年度 目標</h3>
                <div className="space-y-4">
                    <div className="flex justify-between border-b border-slate-50 pb-2">
                        <span className="text-slate-500 text-sm">売上高</span>
                        <span className="font-bold">110億円以上</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-slate-500 text-sm">営業損益率</span>
                        <span className="font-bold">3.0%以上</span>
                    </div>
                </div>
              </div>
              <div className="bg-slate-900 p-6 rounded-2xl text-white shadow-xl">
                <h3 className="font-bold text-emerald-400 mb-4 flex items-center gap-2"><Info size={16} /> 共通行動指針</h3>
                <ul className="space-y-3 text-sm opacity-90">
                  <li className="flex gap-2"><span>・</span><span>ゼロ災害・ゼロクレームの徹底</span></li>
                  <li className="flex gap-2"><span>・</span><span>生産コスト1%低減（DX/JK活動）</span></li>
                  <li className="flex gap-2"><span>・</span><span>「業務私物化の禁止」による技術承継</span></li>
                </ul>
              </div>
            </div>
          )}
        </main>

        <nav className="p-4 bg-white border-t border-slate-50 flex justify-around items-center sticky bottom-0">
          <button onClick={() => setView("home")} className={`flex flex-col items-center gap-1 ${view === "home" ? "text-emerald-700" : "text-slate-300"}`}><BookOpen size={20} /><span className="text-[10px] font-bold">ホーム</span></button>
          <button onClick={() => setView("consultant")} className={`flex flex-col items-center gap-1 ${view === "consultant" ? "text-emerald-700" : "text-slate-300"}`}><Sparkles size={20} /><span className="text-[10px] font-bold">コンサル</span></button>
          <button onClick={() => { setView("daily"); getDailyAction(); }} className={`flex flex-col items-center gap-1 ${view === "daily" ? "text-emerald-700" : "text-slate-300"}`}><Leaf size={20} /><span className="text-[10px] font-bold">アクション</span></button>
        </nav>
      </div>
    </div>
  );
}