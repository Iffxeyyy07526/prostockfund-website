import Link from "next/link";
import {
  ArrowDownRight, ArrowUpRight, BarChart3, Bell, Calculator, CalendarDays,
  ChartNoAxesCombined, ChevronRight, Clock3, Globe2, LineChart, ShieldCheck,
  Smartphone, Users, Wallet
} from "lucide-react";
import LeadForm from "@/components/lead-form";
import LiveMarketBoard from "@/components/live-market-board";
import MarketIntelligence from "@/components/market-intelligence";

const tools = [
  { icon: CalendarDays, title: "Market calendar", text: "Track scheduled economic events and plan around important releases." },
  { icon: Calculator, title: "Margin calculator", text: "Estimate margin requirements before considering a position." },
  { icon: Wallet, title: "Brokerage calculator", text: "Review estimated transaction costs before you trade." },
  { icon: LineChart, title: "Market charts", text: "Study price movement and build a more consistent research process." },
  { icon: Bell, title: "Price alerts", text: "Keep important price levels in view while you focus on your plan." },
  { icon: BarChart3, title: "P&L calculator", text: "Explore potential outcomes and understand risk before execution." },
];

const segments = ["Equity", "Futures", "Options", "Commodities", "Currency", "Indices", "GIFT Nifty"];

export default function Home() {
  return (
    <main>
      <header className="site-header">
        <div className="container flex min-h-[82px] items-center justify-between gap-6">
          <Link href="/" aria-label="ProStockFund home" className="brand-lockup">
            <span className="brand-wordmark">PROSTOCK<span>FUND</span></span>
            <span className="brand-descriptor">TRADING TECHNOLOGY &amp; MARKET ACCESS</span>
          </Link>
          <nav className="hidden items-center gap-8 lg:flex" aria-label="Main navigation">
            <a className="nav-link" href="#markets">Markets</a>
            <a className="nav-link" href="#tools">Tools</a>
            <a className="nav-link" href="#approach">Our approach</a>
            <Link className="nav-link" href="/partners">Partners</Link>
            <a className="nav-link" href="#contact">Contact</a>
          </nav>
          <a href="#markets" className="button-primary">Explore markets <ArrowUpRight size={15}/></a>
        </div>
      </header>

      <section className="hero-section">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="eyebrow eyebrow-gold">TRADING TECHNOLOGY &amp; MARKET ACCESS</p>
            <h1>Your market.<br/><span>Your move.</span></h1>
            <p className="hero-lede">A considered market experience for people who value preparation, perspective and disciplined decisions.</p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <a href="#markets" className="button-primary">Explore the markets <ArrowUpRight size={16}/></a>
              <a href="#approach" className="button-quiet">Discover ProStockFund <ChevronRight size={15}/></a>
            </div>
            <div className="hero-rule"/>
            <div className="hero-footnote"><span>01 / MARKET PERSPECTIVE</span><span>02 / TRADING TOOLS</span><span>03 / PARTNER NETWORK</span></div>
          </div>
          <div className="hero-panel" aria-label="ProStockFund market overview">
            <div className="hero-panel-top"><span>PROSTOCKFUND / MARKET DESK</span><span className="panel-index">01—03</span></div>
            <div className="hero-panel-title">The market,<br/>in context.</div>
            <div className="panel-line"/>
            <div className="panel-stat-grid">
              <div><span className="panel-label">MARKET COVERAGE</span><strong>Multi<span>—</span></strong><small>Explore market segments</small></div>
              <div><span className="panel-label">YOUR PROCESS</span><strong>Clear</strong><small>Research. Plan. Review.</small></div>
            </div>
            <div className="panel-bottom"><ChartNoAxesCombined size={20}/><span>Clarity is a competitive advantage.</span><ArrowDownRight size={17}/></div>
          </div>
        </div>
        <div className="hero-bottom-line"><div className="container"><span>INDIA</span><span>MARKETS · TOOLS · DISCIPLINE</span><span>YOUR MARKET. YOUR MOVE.</span></div></div>
      </section>

      <section id="markets" className="section section-ivory">
        <div className="container">
          <div className="section-heading-row">
            <div><p className="eyebrow">01 / MARKET ACCESS</p><h2 className="section-title">Know the market.<br/><span>Make your move.</span></h2></div>
            <p className="section-intro">Explore market information across key asset classes. Data availability and freshness depend on the underlying provider and market session.</p>
          </div>
          <div className="market-frame"><div className="frame-heading"><span>LIVE MARKET BOARD</span><span>THIRD-PARTY INDICATIVE DATA</span></div><LiveMarketBoard/></div>
          <MarketIntelligence/>
          <div className="segment-list">{segments.map((segment, index) => <div className="segment-item" key={segment}><span className="segment-number">0{index + 1}</span><span>{segment}</span><ArrowUpRight size={16}/></div>)}</div>
        </div>
      </section>

      <section id="tools" className="section section-paper">
        <div className="container">
          <div className="section-heading-row">
            <div><p className="eyebrow">02 / TRADING TOOLS</p><h2 className="section-title">A better process<br/><span>starts with preparation.</span></h2></div>
            <p className="section-intro">Practical utilities to support research, planning and trade review. Designed to keep the important details close at hand.</p>
          </div>
          <div className="tools-grid">{tools.map(({icon: Icon, title, text}, index) => <article className="tool-item" key={title}><div className="tool-top"><span>0{index + 1}</span><Icon size={20}/></div><h3>{title}</h3><p>{text}</p><span className="tool-foot">PROSTOCKFUND TOOLKIT <ArrowUpRight size={13}/></span></article>)}</div>
        </div>
      </section>

      <section id="approach" className="section section-navy">
        <div className="container approach-grid">
          <div><p className="eyebrow eyebrow-gold">03 / THE PROSTOCKFUND APPROACH</p><h2 className="section-title title-light">Discipline is not<br/><span>an afterthought.</span></h2></div>
          <div className="approach-copy"><p>Markets reward preparation, not noise. ProStockFund brings market information, practical tools and partner opportunities into one considered experience.</p><div className="principle-list"><div><ShieldCheck/><span><b>Risk awareness</b><small>Understand exposure before considering reward.</small></span></div><div><Clock3/><span><b>Preparation</b><small>Make research and planning part of the routine.</small></span></div><div><Globe2/><span><b>Market perspective</b><small>Explore multiple segments from one destination.</small></span></div></div></div>
        </div>
      </section>

      <section className="section section-ivory" id="partners">
        <div className="container partner-block">
          <div><p className="eyebrow">04 / PARTNER NETWORK</p><h2 className="section-title">Good partnerships<br/><span>start with clarity.</span></h2><p className="section-intro">Explore partner opportunities with clear expectations, transparent communication and a structured review process.</p></div>
          <div className="partner-action"><p>For professionals and businesses interested in building a relationship with ProStockFund.</p><Link href="/partners" className="button-primary">Explore partnerships <ArrowUpRight size={16}/></Link></div>
        </div>
      </section>

      <section id="contact" className="section section-paper">
        <div className="container contact-grid">
          <div><p className="eyebrow">05 / CONTACT</p><h2 className="section-title">Start a<br/><span>conversation.</span></h2><p className="section-intro">Tell us what you are looking for. Our team can direct your enquiry to the right place.</p><div className="contact-note"><Smartphone size={17}/> A considered experience across desktop and mobile.</div></div>
          <div className="contact-form"><LeadForm/></div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-main"><div><Link href="/" className="brand-lockup footer-brand"><span className="brand-wordmark">PROSTOCK<span>FUND</span></span><span className="brand-descriptor">YOUR MARKET. YOUR MOVE.</span></Link><p className="footer-copy">Trading technology &amp; market access.</p></div><div className="footer-links"><a href="#markets">Markets</a><a href="#tools">Tools</a><a href="#approach">Our approach</a><Link href="/partners">Partners</Link><a href="#contact">Contact</a></div></div>
          <div className="footer-legal"><span>© {new Date().getFullYear()} PROSTOCKFUND. ALL RIGHTS RESERVED.</span><span>Market data is informational and may be delayed or indicative. Trading involves risk. Verify prices, product availability and applicable terms before acting.</span></div>
        </div>
      </footer>
    </main>
  );
}
