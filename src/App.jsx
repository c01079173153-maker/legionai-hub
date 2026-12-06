import React, { useState, useEffect } from 'react';
import { BrowserProvider, JsonRpcProvider, Contract, formatUnits } from 'ethers';
import TokenContractData from './contracts/TokenABI.json';
import './index.css';

// ── Verified BSC Mainnet Constants ──────────────────────────────────────────
const LGAI_ADDRESS = "0xcD59e7C0b2Cd35Eb84403fA932d14EFc5e2D7c56";
const PRESALE_ADDRESS = "0x11967364213108F0440764b27671a967a20E31b4";
const PANCAKE_PAIR_ADDRESS = "0xE3404fA3045EE067592774F99B5544f1F313F409";
const BSC_PUBLIC_RPC = "https://bsc-dataseed.binance.org/";

const BSCSCAN_TOKEN_URL = `https://bscscan.com/token/${LGAI_ADDRESS}`;
const PANCAKESWAP_URL = `https://pancakeswap.finance/swap?outputCurrency=${LGAI_ADDRESS}&chain=bsc`;
const DEXSCREENER_URL = `https://dexscreener.com/bsc/${PANCAKE_PAIR_ADDRESS}`;
const DEXSCREENER_EMBED = `https://dexscreener.com/bsc/${PANCAKE_PAIR_ADDRESS}?embed=1&theme=dark&trades=0&info=0`;
const WHITEPAPER_URL = "https://lgai-empire.onrender.com/whitepaper.html";
const COMMUNITY_URL = "https://lgai-empire.onrender.com/community.html";

const LGAI_ABI = TokenContractData.abi;
const MAX_SUPPLY = 1_000_000_000;

const COPY = {
  en: {
    lang_name: "English",
    nav_terminal: "AI Scanner",
    nav_chart: "Live Chart",
    nav_tokenomics: "Tokenomics",
    btn_connect: "Connect Wallet",
    hero_badge: "LIVE ON BSC MAINNET · PANCAKESWAP V2",
    hero_title: "Autonomous AI On-Chain Intelligence Terminal",
    hero_sub: "Real-time BSC smart-contract security auditing, live DEX liquidity telemetry, and deflationary 0.5% auto-burn tokenomics powered by $LGAI.",
    btn_trade: "Trade $LGAI on PancakeSwap",
    btn_wp: "Interactive Whitepaper",
    scanner_title: "🔍 LegionAI BSC Token Security & Market Scanner (Free Live Tool)",
    scanner_sub: "Paste any BNB Smart Chain (BEP-20) contract address to run a live GoPlus Security + DexScreener audit.",
    scanner_btn: "Run AI Audit",
    chart_title: "📊 Live $LGAI / WBNB Market Chart",
    tok_title: "$LGAI Deflationary Tokenomics",
    tok_sub: "Fixed 1,000,000,000 supply · 0.5% automatic burn per transfer down to 500,000,000 floor · Zero minting.",
    footer: "© 2026 LegionAI ($LGAI) · Autonomous AI × Web3 Protocol on BNB Smart Chain.",
  },
  kr: {
    lang_name: "한국어",
    nav_terminal: "AI 토큰 스캐너",
    nav_chart: "실시간 차트",
    nav_tokenomics: "토크노믹스",
    btn_connect: "지갑 연결",
    hero_badge: "BSC 메인넷 실거래 중 · PANCAKESWAP V2",
    hero_title: "자율 AI 온체인 인텔리전스 터미널",
    hero_sub: "실시간 BSC 스마트 컨트랙트 보안 감사, 라이브 DEX 유동성 분석, 그리고 0.5% 자동 소각 디플레이션 구조를 결합한 $LGAI Web3 AI 프로토콜입니다.",
    btn_trade: "팬케이크스왑에서 $LGAI 거래",
    btn_wp: "인터랙티브 백서",
    scanner_title: "🔍 LegionAI BSC 토큰 보안 · 시세 실시간 스캐너 (무료 개방)",
    scanner_sub: "아무 BSC(BEP-20) 컨트랙트 주소나 입력하면 GoPlus 보안 감사 + DexScreener 실시간 시세를 즉시 분석합니다.",
    scanner_btn: "AI 실시간 감사 실행",
    chart_title: "📊 $LGAI / WBNB 실시간 온체인 차트",
    tok_title: "$LGAI 디플레이션 토크노믹스",
    tok_sub: "총 발행량 10억 개 고정 · 거래 시 0.5% 자동 영구 소각(유통량 5억 개 하한선) · 추가 발행 불가.",
    footer: "© 2026 LegionAI ($LGAI) · BNB Smart Chain 기반 자율 AI × Web3 프로토콜.",
  }
};

export default function App() {
  const [lang, setLang] = useState('en');
  const [walletAddress, setWalletAddress] = useState(null);
  const [lgaiBalance, setLgaiBalance] = useState("0");
  const [copiedCa, setCopiedCa] = useState(false);

  // Live $LGAI Telemetry
  const [liveStats, setLiveStats] = useState({
    priceUsd: null,
    fdv: null,
    liquidityUsd: null,
    volume24h: null,
    totalSupply: MAX_SUPPLY,
    burned: 0,
    loading: true,
  });

  // Free BSC AI Security & Market Scanner State
  const [scanAddr, setScanAddr] = useState(LGAI_ADDRESS);
  const [scanLoading, setScanLoading] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [scanError, setScanError] = useState("");
  const [trendingBsc, setTrendingBsc] = useState([]);

  const fetchTrendingBsc = async () => {
    try {
      const r = await fetch("https://api.dexscreener.com/token-boosts/top/v1");
      const list = await r.json();
      if (!Array.isArray(list)) return;
      const seen = new Set();
      const bscTop = [];
      for (const item of list) {
        if (item.chainId !== "bsc" || !item.tokenAddress) continue;
        const low = item.tokenAddress.toLowerCase();
        if (seen.has(low)) continue;
        seen.add(low);
        bscTop.push({
          address: item.tokenAddress,
          desc: (item.description || "").slice(0, 40),
          amount: item.totalAmount || 0,
        });
        if (bscTop.length >= 6) break;
      }
      setTrendingBsc(bscTop);
    } catch {}
  };

  const shareAuditToX = (res) => {
    if (!res) return;
    const hp = res.isHoneypot === null ? "Pending" : res.isHoneypot ? "HONEYPOT" : "SAFE";
    const text = `🔍 AI Security Audit for $${res.symbol} (BSC)\n• AI Safety Score: ${res.score}/100\n• Honeypot: ${hp} | Tax: ${res.buyTax}/${res.sellTax}\n• Price: ${res.priceUsd} | Liquidity: ${res.liquidityUsd}\n\nScanned free on LegionAI ($LGAI) Terminal 👇\nhttps://legionai-hub.vercel.app/\n#BSC #BNBChain #LGAI #CryptoSecurity`;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  const t = COPY[lang] || COPY.en;
  const formatAddr = (a) => (a ? `${a.slice(0, 6)}...${a.slice(-4)}` : '');

  const fetchLiveLgaiTelemetry = async () => {
    try {
      const [dsRes, rpcSupply] = await Promise.all([
        fetch(`https://api.dexscreener.com/latest/dex/pairs/bsc/${PANCAKE_PAIR_ADDRESS}`).then((r) => r.json()).catch(() => null),
        (async () => {
          const provider = new JsonRpcProvider(BSC_PUBLIC_RPC);
          const contract = new Contract(LGAI_ADDRESS, LGAI_ABI, provider);
          const ts = await contract.totalSupply();
          return parseFloat(formatUnits(ts, 18));
        })().catch(() => MAX_SUPPLY),
      ]);

      const pair = dsRes?.pair || (dsRes?.pairs && dsRes.pairs[0]) || null;
      const burned = Math.max(0, MAX_SUPPLY - rpcSupply);

      setLiveStats({
        priceUsd: pair?.priceUsd ? parseFloat(pair.priceUsd) : null,
        fdv: pair?.fdv || null,
        liquidityUsd: pair?.liquidity?.usd || null,
        volume24h: pair?.volume?.h24 ?? null,
        totalSupply: rpcSupply,
        burned,
        loading: false,
      });
    } catch {
      setLiveStats((prev) => ({ ...prev, loading: false }));
    }
  };

  const runTokenScan = async (targetAddr) => {
    const addr = (targetAddr || scanAddr).trim();
    if (!/^0x[a-fA-F0-9]{40}$/.test(addr)) {
      setScanError("Please enter a valid 42-character BSC contract address (0x...).");
      return;
    }
    setScanError("");
    setScanLoading(true);
    try {
      const [gpRes, dsRes] = await Promise.all([
        fetch(`https://api.gopluslabs.io/api/v1/token_security/56?contract_addresses=${addr}`).then((r) => r.json()).catch(() => null),
        fetch(`https://api.dexscreener.com/latest/dex/tokens/${addr}`).then((r) => r.json()).catch(() => null),
      ]);
      const sec = gpRes?.result?.[addr.toLowerCase()] || null;
      const pairs = (dsRes?.pairs || []).filter((p) => p.chainId === "bsc");
      const topPair = pairs.sort((a, b) => (b.liquidity?.usd || 0) - (a.liquidity?.usd || 0))[0] || null;

      let score = 100;
      const flags = [];
      if (sec) {
        if (sec.is_honeypot === "1") { score -= 70; flags.push("🚨 Honeypot Detected"); }
        if (sec.is_mintable === "1") { score -= 20; flags.push("⚠️ Mintable Supply"); }
        if (sec.cannot_sell_all === "1") { score -= 35; flags.push("🚨 Cannot Sell All"); }
        if (sec.is_open_source === "0") { score -= 15; flags.push("⚠️ Unverified Source"); }
        const buyTax = parseFloat(sec.buy_tax || "0") * 100;
        const sellTax = parseFloat(sec.sell_tax || "0") * 100;
        if (buyTax > 10 || sellTax > 10) { score -= 20; flags.push(`⚠️ High Tax (${buyTax.toFixed(1)}%/${sellTax.toFixed(1)}%)`); }
      } else {
        flags.push("ℹ️ Security index pending on GoPlus");
      }
      if (!topPair) {
        score -= 10;
        flags.push("ℹ️ No active BSC DEX liquidity pair indexed");
      }
      score = Math.max(0, Math.min(100, score));

      setScanResult({
        address: addr,
        name: sec?.token_name || topPair?.baseToken?.name || "Unknown BEP-20",
        symbol: sec?.token_symbol || topPair?.baseToken?.symbol || "TOKEN",
        score,
        isHoneypot: sec ? sec.is_honeypot === "1" : null,
        isMintable: sec ? sec.is_mintable === "1" : null,
        isOpenSource: sec ? sec.is_open_source === "1" : null,
        buyTax: sec?.buy_tax ? (parseFloat(sec.buy_tax) * 100).toFixed(2) + "%" : "N/A",
        sellTax: sec?.sell_tax ? (parseFloat(sec.sell_tax) * 100).toFixed(2) + "%" : "N/A",
        holderCount: sec?.holder_count || "N/A",
        priceUsd: topPair?.priceUsd ? `$${topPair.priceUsd}` : "N/A",
        liquidityUsd: topPair?.liquidity?.usd ? `$${Number(topPair.liquidity.usd).toLocaleString()}` : "N/A",
        fdv: topPair?.fdv ? `$${Number(topPair.fdv).toLocaleString()}` : "N/A",
        dexUrl: topPair?.url || `https://bscscan.com/token/${addr}`,
        flags,
      });
    } catch {
      setScanError("Failed to query live on-chain APIs. Please retry.");
    } finally {
      setScanLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveLgaiTelemetry();
    runTokenScan(LGAI_ADDRESS);
    fetchTrendingBsc();
    const timer = setInterval(fetchLiveLgaiTelemetry, 30000);
    return () => clearInterval(timer);
  }, []);

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert("MetaMask or Web3 wallet is required.");
      return;
    }
    try {
      const provider = new BrowserProvider(window.ethereum);
      const accounts = await provider.send("eth_requestAccounts", []);
      setWalletAddress(accounts[0]);
      try {
        await provider.send("wallet_switchEthereumChain", [{ chainId: "0x38" }]);
      } catch {}
      const contract = new Contract(LGAI_ADDRESS, LGAI_ABI, provider);
      const bal = await contract.balanceOf(accounts[0]);
      setLgaiBalance(formatUnits(bal, 18));
    } catch (e) {
      console.error(e);
    }
  };

  const copyContract = () => {
    navigator.clipboard.writeText(LGAI_ADDRESS);
    setCopiedCa(true);
    setTimeout(() => setCopiedCa(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#06080f] text-slate-100 font-sans">
      {/* Top Live Ticker */}
      <div className="w-full bg-gradient-to-r from-amber-400 via-yellow-300 to-cyan-400 text-slate-950 py-2 px-4 text-center text-xs md:text-sm font-extrabold flex flex-wrap items-center justify-center gap-3">
        <span>🥞 $LGAI LIVE ON PANCAKESWAP V2 (BSC MAINNET)</span>
        <span>·</span>
        <span>Price: {liveStats.priceUsd ? `$${liveStats.priceUsd.toFixed(7)}` : "Live"}</span>
        <span>·</span>
        <span>Burned: {liveStats.burned.toLocaleString(undefined, { maximumFractionDigits: 2 })} LGAI 🔥</span>
        <a href={PANCAKESWAP_URL} target="_blank" rel="noopener noreferrer" className="underline font-black">Trade Now ↗</a>
      </div>

      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#06080f]/90 backdrop-blur">
        <div className="max-w-7xl mx-auto px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">🔮</span>
            <span className="text-lg font-black tracking-tight bg-gradient-to-r from-cyan-300 to-amber-300 bg-clip-text text-transparent">
              LegionAI ($LGAI)
            </span>
          </div>

          <nav className="flex flex-wrap items-center gap-5 text-xs md:text-sm font-semibold text-slate-300">
            <a href="#scanner" className="hover:text-cyan-300 transition">{t.nav_terminal}</a>
            <a href="#chart" className="hover:text-cyan-300 transition">{t.nav_chart}</a>
            <a href="#tokenomics" className="hover:text-cyan-300 transition">{t.nav_tokenomics}</a>
            <a href={WHITEPAPER_URL} target="_blank" rel="noopener noreferrer" className="hover:text-amber-300 transition">Whitepaper ↗</a>
            <a href={COMMUNITY_URL} target="_blank" rel="noopener noreferrer" className="hover:text-cyan-300 transition">Community ↗</a>
          </nav>

          <div className="flex items-center gap-2">
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200"
            >
              <option value="en">English</option>
              <option value="kr">한국어</option>
            </select>
            <a
              href={PANCAKESWAP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-xs transition"
            >
              🥞 Trade
            </a>
            <button
              onClick={connectWallet}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-white transition"
            >
              {walletAddress ? `${Number(lgaiBalance).toLocaleString(undefined, { maximumFractionDigits: 0 })} LGAI · ${formatAddr(walletAddress)}` : t.btn_connect}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-5 py-10 space-y-12">
        {/* Hero + Live On-Chain Telemetry */}
        <section className="text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-xs font-extrabold tracking-wide">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            {t.hero_badge}
          </div>
          <h1 className="text-3xl md:text-6xl font-black tracking-tight leading-tight bg-gradient-to-r from-white via-cyan-200 to-amber-300 bg-clip-text text-transparent">
            {t.hero_title}
          </h1>
          <p className="max-w-2xl mx-auto text-sm md:text-base text-slate-400 leading-relaxed">
            {t.hero_sub}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href={PANCAKESWAP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-cyan-400 text-slate-950 font-black text-sm shadow-lg hover:scale-[1.02] transition"
            >
              🥞 {t.btn_trade}
            </a>
            <a
              href={DEXSCREENER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3.5 rounded-2xl bg-slate-900 border border-emerald-500/40 text-emerald-300 font-bold text-sm hover:bg-slate-800 transition"
            >
              📊 DexScreener Live ↗
            </a>
            <a
              href={BSCSCAN_TOKEN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3.5 rounded-2xl bg-slate-900 border border-amber-500/40 text-amber-300 font-bold text-sm hover:bg-slate-800 transition"
            >
              🔍 BscScan ↗
            </a>
            <a
              href={WHITEPAPER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3.5 rounded-2xl bg-slate-900 border border-slate-700 text-slate-200 font-bold text-sm hover:bg-slate-800 transition"
            >
              📄 {t.btn_wp}
            </a>
          </div>

          {/* Contract Copy Pill */}
          <div className="inline-flex flex-wrap items-center justify-center gap-2 bg-slate-900/90 border border-slate-800 rounded-2xl px-4 py-2 text-xs font-mono text-slate-300">
            <span className="text-amber-400 font-bold">BSC Contract:</span>
            <span className="break-all">{LGAI_ADDRESS}</span>
            <button onClick={copyContract} className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 font-sans font-bold">
              {copiedCa ? "✅ Copied" : "Copy"}
            </button>
          </div>

          {/* 4 Live On-Chain Stat Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-4">
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 text-left">
              <div className="text-xs text-slate-400 font-bold">LIVE PRICE (USD)</div>
              <div className="text-2xl font-black text-emerald-400 mt-1 font-mono">
                {liveStats.priceUsd ? `$${liveStats.priceUsd.toFixed(6)}` : "Loading..."}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">PancakeSwap V2 Real-Time</div>
            </div>
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 text-left">
              <div className="text-xs text-slate-400 font-bold">FDV / MARKET CAP</div>
              <div className="text-2xl font-black text-white mt-1 font-mono">
                {liveStats.fdv ? `$${Number(liveStats.fdv).toLocaleString()}` : "Loading..."}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">Liquidity: {liveStats.liquidityUsd ? `$${Number(liveStats.liquidityUsd).toFixed(2)}` : "-"}</div>
            </div>
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 text-left">
              <div className="text-xs text-slate-400 font-bold">LIVE BURNED $LGAI 🔥</div>
              <div className="text-2xl font-black text-amber-400 mt-1 font-mono">
                {liveStats.burned.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">0.5% Auto-Burn (500M Floor)</div>
            </div>
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 text-left">
              <div className="text-xs text-slate-400 font-bold">CIRCULATING SUPPLY</div>
              <div className="text-2xl font-black text-cyan-300 mt-1 font-mono">
                {liveStats.totalSupply.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">Live BSC On-Chain RPC</div>
            </div>
          </div>
        </section>

        {/* FREE UTILITY PRODUCT: LegionAI BSC Token Security & Market Scanner */}
        <section id="scanner" className="bg-slate-900/75 border border-cyan-500/30 rounded-3xl p-6 md:p-8 space-y-5">
          <div className="space-y-1">
            <h2 className="text-xl md:text-2xl font-black text-cyan-300">{t.scanner_title}</h2>
            <p className="text-xs md:text-sm text-slate-400">{t.scanner_sub}</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={scanAddr}
              onChange={(e) => setScanAddr(e.target.value)}
              placeholder="0x... (BSC BEP-20 Contract Address)"
              className="flex-1 bg-slate-950 border border-slate-700 focus:border-cyan-400 focus:outline-none rounded-xl px-4 py-3 text-sm font-mono text-white"
            />
            <button
              onClick={() => runTokenScan(scanAddr)}
              disabled={scanLoading}
              className="px-6 py-3 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-sm transition disabled:opacity-50"
            >
              {scanLoading ? "Scanning BSC..." : t.scanner_btn}
            </button>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <span className="text-slate-500">Quick Scan:</span>
            {[
              { label: "$LGAI (LegionAI)", addr: LGAI_ADDRESS },
              { label: "CAKE (PancakeSwap)", addr: "0x0E09FaBB73Bd3Ade0a17ECC321fD13a19e81cE82" },
              { label: "WBNB", addr: "0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c" },
            ].map((q) => (
              <button
                key={q.addr}
                onClick={() => { setScanAddr(q.addr); runTokenScan(q.addr); }}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold"
              >
                {q.label}
              </button>
            ))}
          </div>

          {scanError && <div className="text-xs text-rose-400 font-bold">{scanError}</div>}

          {scanResult && (
            <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div>
                  <div className="text-lg font-black text-white">
                    {scanResult.name} <span className="text-cyan-400">(${scanResult.symbol})</span>
                  </div>
                  <div className="text-xs font-mono text-slate-500 break-all">{scanResult.address}</div>
                </div>
                <div className={`px-4 py-2 rounded-xl font-black text-sm ${scanResult.score >= 80 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : scanResult.score >= 50 ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'}`}>
                  AI Safety Score: {scanResult.score} / 100
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div className="bg-slate-900 rounded-xl p-3"><div className="text-slate-400">Price</div><div className="font-bold text-emerald-400 text-sm mt-0.5">{scanResult.priceUsd}</div></div>
                <div className="bg-slate-900 rounded-xl p-3"><div className="text-slate-400">Liquidity</div><div className="font-bold text-white text-sm mt-0.5">{scanResult.liquidityUsd}</div></div>
                <div className="bg-slate-900 rounded-xl p-3"><div className="text-slate-400">Buy / Sell Tax</div><div className="font-bold text-amber-300 text-sm mt-0.5">{scanResult.buyTax} / {scanResult.sellTax}</div></div>
                <div className="bg-slate-900 rounded-xl p-3"><div className="text-slate-400">Holders</div><div className="font-bold text-cyan-300 text-sm mt-0.5">{scanResult.holderCount}</div></div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800">
                    Honeypot: {scanResult.isHoneypot === null ? "Pending" : scanResult.isHoneypot ? "🚨 YES" : "✅ SAFE"}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800">
                    Mintable: {scanResult.isMintable === null ? "Pending" : scanResult.isMintable ? "⚠️ YES" : "✅ FIXED"}
                  </span>
                  {scanResult.flags.map((fl, i) => (
                    <span key={i} className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">{fl}</span>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => shareAuditToX(scanResult)}
                    className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-200 text-slate-950 font-black text-xs transition"
                  >
                    𝕏 Share Audit Report
                  </button>
                  <a href={scanResult.dexUrl} target="_blank" rel="noopener noreferrer" className="text-cyan-400 underline font-bold">
                    View Full Market Data ↗
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* Live BSC Trending Token Radar */}
          {trendingBsc.length > 0 && (
            <div className="pt-3 border-t border-slate-800/80 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-amber-300">📡 LIVE BSC TRENDING RADAR (Click any token for instant AI Audit)</span>
                <button onClick={fetchTrendingBsc} className="text-[11px] text-slate-400 hover:text-white underline">Refresh</button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {trendingBsc.map((tb) => (
                  <button
                    key={tb.address}
                    onClick={() => { setScanAddr(tb.address); runTokenScan(tb.address); }}
                    className="text-left p-2.5 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 transition"
                  >
                    <div className="text-xs font-mono font-bold text-cyan-300">{formatAddr(tb.address)}</div>
                    <div className="text-[11px] text-slate-400 truncate mt-0.5">{tb.desc || "Hot Boosted BSC Token"}</div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Live Embedded DexScreener Chart */}
        <section id="chart" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl md:text-2xl font-black text-white">{t.chart_title}</h2>
            <a href={DEXSCREENER_URL} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-emerald-400 underline">
              Open Fullscreen on DexScreener ↗
            </a>
          </div>
          <div className="w-full h-[520px] rounded-3xl overflow-hidden border border-slate-800 bg-slate-950">
            <iframe
              src={DEXSCREENER_EMBED}
              title="LGAI Live Chart"
              className="w-full h-full border-0"
              loading="lazy"
            />
          </div>
        </section>

        {/* Tokenomics */}
        <section id="tokenomics" className="space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-2xl md:text-3xl font-black text-white">{t.tok_title}</h2>
            <p className="text-sm text-slate-400">{t.tok_sub}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { pct: "40%", val: "400M LGAI", label: "Ecosystem Treasury / Distribution", desc: "Locked in audited smart contract (Presale paused for anti-bot protection)" },
              { pct: "30%", val: "300M LGAI", label: "DEX Liquidity & Market Expansion", desc: "PancakeSwap V2 BSC Mainnet Pair live & expandable" },
              { pct: "20%", val: "200M LGAI", label: "AI Terminal & Agent Incentives", desc: "Powering autonomous on-chain security & data intelligence" },
              { pct: "10%", val: "100M LGAI", label: "Core Protocol Reserve", desc: "Long-term infrastructure & CEX listing preparation" },
            ].map((item) => (
              <div key={item.label} className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-2">
                <div className="text-xs font-black text-amber-400">{item.pct}</div>
                <div className="text-2xl font-black text-white">{item.val}</div>
                <div className="text-sm font-bold text-cyan-300">{item.label}</div>
                <div className="text-xs text-slate-400 leading-relaxed">{item.desc}</div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800/80 py-8 text-center text-xs text-slate-500 space-y-2">
        <div>{t.footer}</div>
        <div className="flex justify-center gap-4">
          <a href={BSCSCAN_TOKEN_URL} target="_blank" rel="noopener noreferrer" className="hover:text-amber-300">BscScan Token</a>
          <a href={PANCAKESWAP_URL} target="_blank" rel="noopener noreferrer" className="hover:text-cyan-300">PancakeSwap V2</a>
          <a href={DEXSCREENER_URL} target="_blank" rel="noopener noreferrer" className="hover:text-emerald-300">DexScreener</a>
          <a href={WHITEPAPER_URL} target="_blank" rel="noopener noreferrer" className="hover:text-white">Whitepaper</a>
        </div>
      </footer>
    </div>
  );
}
