"""
Neon Analyz - Free Technical Analysis Platform
Backend with yfinance + Technical Analysis Libraries
NO COST - 100% Free!
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import yfinance as yf
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import logging
from typing import Optional

# Technical Analysis Libraries
import pandas_ta as ta

# Initialize FastAPI app
app = FastAPI(
    title="Neon Analyz - Free Technical Analysis API",
    description="100% Free technical analysis using yfinance and Python libraries",
    version="2.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


# Request/Response Models
class AnalysisRequest(BaseModel):
    symbol: str  # Stock symbol (e.g., AAPL, TSLA, BTC-USD)
    period: str = "3mo"  # 1d, 5d, 1mo, 3mo, 6mo, 1y, 2y, 5y, 10y, ytd, max


class AnalysisResponse(BaseModel):
    sentiment: str
    summary: str
    findings: list
    strategy: dict
    chart_data: Optional[dict] = None


# Health check endpoint
@app.get("/")
async def root():
    return {
        "status": "online",
        "service": "Neon Analyz - Free Technical Analysis API",
        "version": "2.0.0",
        "cost": "FREE!"
    }


@app.get("/health")
async def health_check():
    return {"status": "healthy", "cost": "FREE"}


# Main analysis endpoint
@app.post("/api/analyze-symbol", response_model=AnalysisResponse)
async def analyze_symbol(request: AnalysisRequest):
    """
    Analyze a stock/crypto using yfinance data and technical indicators
    
    Args:
        request: AnalysisRequest with symbol and period
        
    Returns:
        AnalysisResponse with structured technical analysis
    """
    try:
        logger.info(f"Analyzing {request.symbol} for period {request.period}")
        
        # Fetch data from yfinance
        ticker = yf.Ticker(request.symbol)
        df = ticker.history(period=request.period)
        
        if df.empty:
            raise HTTPException(
                status_code=404,
                detail=f"No data found for symbol {request.symbol}"
            )
        
        # Calculate technical indicators
        analysis = perform_technical_analysis(df, request.symbol)
        
        logger.info(f"Analysis completed for {request.symbol}")
        return analysis
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error during analysis: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Analysis failed: {str(e)}"
        )



# ===== Chart Image Analysis =====

class ChartImageRequest(BaseModel):
    symbol: str
    period: str = "3mo"


def generate_signals(df: pd.DataFrame, latest: pd.Series, symbol: str) -> dict:
    """
    Generate detailed AL/SAT/BEKLE trading signals based on technical indicators.
    Each signal includes: type, indicator name, description, confidence level.
    """
    rsi = latest.get('RSI_14', 50)
    macd = latest.get('MACD_12_26_9', 0)
    macd_signal = latest.get('MACDs_12_26_9', 0)
    macd_hist = latest.get('MACDh_12_26_9', 0)
    sma20 = latest.get('SMA_20', 0)
    sma50 = latest.get('SMA_50', 0)
    sma200 = latest.get('SMA_200', 0)
    ema20 = latest.get('EMA_20', 0)
    bb_upper = latest.get('BBU_20_2.0', 0)
    bb_lower = latest.get('BBL_20_2.0', 0)
    bb_mid = latest.get('BBM_20_2.0', 0)
    close = latest['Close']

    signals = []
    buy_count = 0
    sell_count = 0
    hold_count = 0

    # --- 1. RSI Signal ---
    if rsi < 30:
        signals.append({
            "type": "AL",
            "indicator": "RSI",
            "value": f"{rsi:.1f}",
            "description": f"RSI {rsi:.1f} ile aşırı satım bölgesinde. Toparlanma potansiyeli yüksek.",
            "confidence": "yüksek" if rsi < 20 else "orta"
        })
        buy_count += 1
    elif rsi > 70:
        signals.append({
            "type": "SAT",
            "indicator": "RSI",
            "value": f"{rsi:.1f}",
            "description": f"RSI {rsi:.1f} ile aşırı alım bölgesinde. Düzeltme riski mevcut.",
            "confidence": "yüksek" if rsi > 80 else "orta"
        })
        sell_count += 1
    elif rsi > 50:
        signals.append({
            "type": "BEKLE",
            "indicator": "RSI",
            "value": f"{rsi:.1f}",
            "description": f"RSI {rsi:.1f} ile pozitif momentum alanında. Mevcut trendi takip edin.",
            "confidence": "düşük"
        })
        hold_count += 1
    else:
        signals.append({
            "type": "BEKLE",
            "indicator": "RSI",
            "value": f"{rsi:.1f}",
            "description": f"RSI {rsi:.1f} ile negatif momentum alanında. Dipten dönüş sinyali bekleniyor.",
            "confidence": "düşük"
        })
        hold_count += 1

    # --- 2. MACD Signal ---
    if macd > macd_signal and macd_hist > 0:
        if macd_hist > abs(macd) * 0.1:
            signals.append({
                "type": "AL",
                "indicator": "MACD",
                "value": f"{macd:.4f}",
                "description": "MACD sinyal çizgisinin üzerinde ve histogram pozitif. Yükseliş momentumu güçleniyor.",
                "confidence": "yüksek"
            })
            buy_count += 1
        else:
            signals.append({
                "type": "AL",
                "indicator": "MACD",
                "value": f"{macd:.4f}",
                "description": "MACD sinyal çizgisinin üzerinde. Yükseliş momentumu başlıyor.",
                "confidence": "orta"
            })
            buy_count += 1
    elif macd < macd_signal and macd_hist < 0:
        signals.append({
            "type": "SAT",
            "indicator": "MACD",
            "value": f"{macd:.4f}",
            "description": "MACD sinyal çizgisinin altında ve histogram negatif. Düşüş momentumu güçleniyor.",
            "confidence": "yüksek" if abs(macd_hist) > abs(macd) * 0.1 else "orta"
        })
        sell_count += 1
    else:
        signals.append({
            "type": "BEKLE",
            "indicator": "MACD",
            "value": f"{macd:.4f}",
            "description": "MACD momentum değişim aşamasında. Sinyal netleşmesini bekleyin.",
            "confidence": "düşük"
        })
        hold_count += 1

    # --- 3. SMA Crossover Signal ---
    if close > sma20 > sma50:
        signals.append({
            "type": "AL",
            "indicator": "SMA Crossover",
            "value": f"Fiyat > SMA20 > SMA50",
            "description": "Fiyat tüm kısa ve orta vadeli ortalamaların üzerinde. Güçlü yükseliş trendi.",
            "confidence": "yüksek"
        })
        buy_count += 1
    elif close < sma20 < sma50:
        signals.append({
            "type": "SAT",
            "indicator": "SMA Crossover",
            "value": f"Fiyat < SMA20 < SMA50",
            "description": "Fiyat tüm kısa ve orta vadeli ortalamaların altında. Güçlü düşüş trendi.",
            "confidence": "yüksek"
        })
        sell_count += 1
    elif close > sma20:
        signals.append({
            "type": "AL",
            "indicator": "SMA Crossover",
            "value": f"Fiyat > SMA20",
            "description": "Fiyat kısa vadeli ortalamanın üzerinde. Kısa vadeli yükseliş eğilimi.",
            "confidence": "orta"
        })
        buy_count += 1
    else:
        signals.append({
            "type": "SAT",
            "indicator": "SMA Crossover",
            "value": f"Fiyat < SMA20",
            "description": "Fiyat kısa vadeli ortalamanın altında. Kısa vadeli düşüş eğilimi.",
            "confidence": "orta"
        })
        sell_count += 1

    # --- 4. Bollinger Bands Signal ---
    if close <= bb_lower:
        signals.append({
            "type": "AL",
            "indicator": "Bollinger Bands",
            "value": f"Fiyat ≤ Alt Bant",
            "description": "Fiyat Bollinger alt bandına ulaştı. Aşırı satım bölgesi, tepki yükselişi bekleniyor.",
            "confidence": "yüksek"
        })
        buy_count += 1
    elif close >= bb_upper:
        signals.append({
            "type": "SAT",
            "indicator": "Bollinger Bands",
            "value": f"Fiyat ≥ Üst Bant",
            "description": "Fiyat Bollinger üst bandına ulaştı. Aşırı alım bölgesi, geri çekilme bekleniyor.",
            "confidence": "yüksek"
        })
        sell_count += 1
    else:
        bb_position = ((close - bb_lower) / (bb_upper - bb_lower) * 100) if (bb_upper - bb_lower) > 0 else 50
        signals.append({
            "type": "BEKLE",
            "indicator": "Bollinger Bands",
            "value": f"Band içi %{bb_position:.0f}",
            "description": f"Fiyat Bollinger bantları içinde (%{bb_position:.0f}). Normal işlem aralığında.",
            "confidence": "düşük"
        })
        hold_count += 1

    # --- 5. Golden/Death Cross Signal ---
    if sma50 > 0 and sma200 > 0:
        if sma50 > sma200:
            signals.append({
                "type": "AL",
                "indicator": "Golden Cross",
                "value": f"SMA50 > SMA200",
                "description": "50 günlük ortalama 200 günlük ortalamanın üzerinde. Uzun vadeli yükseliş sinyali.",
                "confidence": "yüksek"
            })
            buy_count += 1
        else:
            signals.append({
                "type": "SAT",
                "indicator": "Death Cross",
                "value": f"SMA50 < SMA200",
                "description": "50 günlük ortalama 200 günlük ortalamanın altında. Uzun vadeli düşüş sinyali.",
                "confidence": "yüksek"
            })
            sell_count += 1

    # --- 6. Volume Analysis ---
    if len(df) >= 20:
        avg_vol = df['Volume'].tail(20).mean()
        latest_vol = latest.get('Volume', 0)
        if latest_vol > avg_vol * 1.5:
            vol_direction = "AL" if close > df['Close'].iloc[-2] else "SAT"
            signals.append({
                "type": vol_direction,
                "indicator": "Hacim Analizi",
                "value": f"{latest_vol/avg_vol:.1f}x ortalama",
                "description": f"Hacim ortalamanın {latest_vol/avg_vol:.1f} katı. {'Güçlü alım' if vol_direction == 'AL' else 'Güçlü satış'} baskısı mevcut.",
                "confidence": "orta"
            })
            if vol_direction == "AL":
                buy_count += 1
            else:
                sell_count += 1
        else:
            signals.append({
                "type": "BEKLE",
                "indicator": "Hacim Analizi",
                "value": f"Normal hacim",
                "description": "İşlem hacmi ortalama seviyede. Belirgin bir baskı görülmüyor.",
                "confidence": "düşük"
            })
            hold_count += 1

    # Determine overall signal
    total = buy_count + sell_count + hold_count
    if buy_count > sell_count and buy_count > hold_count:
        overall = "AL"
        overall_confidence = "yüksek" if buy_count >= 4 else ("orta" if buy_count >= 3 else "düşük")
    elif sell_count > buy_count and sell_count > hold_count:
        overall = "SAT"
        overall_confidence = "yüksek" if sell_count >= 4 else ("orta" if sell_count >= 3 else "düşük")
    else:
        overall = "BEKLE"
        overall_confidence = "orta"

    currency = "₺" if ".IS" in symbol.upper() else "$"

    return {
        "overall_signal": overall,
        "overall_confidence": overall_confidence,
        "buy_count": buy_count,
        "sell_count": sell_count,
        "hold_count": hold_count,
        "total_signals": total,
        "current_price": f"{currency}{close:.2f}",
        "signals": signals
    }


@app.post("/api/analyze-chart-image")
async def analyze_chart_image(request: ChartImageRequest):
    """
    Analyze a stock based on user-uploaded chart image.
    The image is for user reference; analysis uses real yfinance data.
    Returns full technical analysis + detailed trading signals.
    """
    try:
        logger.info(f"Chart image analysis for {request.symbol}, period {request.period}")

        ticker = yf.Ticker(request.symbol)
        df = ticker.history(period=request.period)

        if df.empty:
            raise HTTPException(
                status_code=404,
                detail=f"No data found for symbol {request.symbol}"
            )

        # Calculate indicators
        df.ta.rsi(length=14, append=True)
        df.ta.macd(append=True)
        df.ta.bbands(length=20, append=True)
        df.ta.sma(length=20, append=True)
        df.ta.sma(length=50, append=True)
        df.ta.sma(length=200, append=True)
        df.ta.ema(length=20, append=True)

        latest = df.iloc[-1]

        # Full technical analysis (reuse existing)
        analysis = perform_technical_analysis(df, request.symbol)

        # Generate trading signals
        signal_data = generate_signals(df, latest, request.symbol)

        return {
            **analysis,
            "signal_data": signal_data,
            "uploaded_image_analysis": True
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Chart image analysis error: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Analysis failed: {str(e)}"
        )


class ComparisonRequest(BaseModel):
    symbol1: str
    symbol2: str
    period: str = "3mo"


class SimulationRequest(BaseModel):
    symbol: str
    period: str = "1y"


@app.post("/api/compare-symbols")
async def compare_symbols(request: ComparisonRequest):
    """
    Compare two stocks performance (percentage change)
    """
    try:
        logger.info(f"Comparing {request.symbol1} vs {request.symbol2}")
        
        # Fetch data
        df1 = yf.Ticker(request.symbol1).history(period=request.period)
        df2 = yf.Ticker(request.symbol2).history(period=request.period)
        
        if df1.empty or df2.empty:
            raise HTTPException(status_code=404, detail="One or both symbols not found")
            
        # Align dates
        # Get common dates
        # Convert to timezone-naive to prevent mismatch between different exchanges (e.g. BIST vs Crypto)
        df1.index = df1.index.tz_localize(None)
        df2.index = df2.index.tz_localize(None)

        common_index = df1.index.intersection(df2.index)
        df1 = df1.loc[common_index]
        df2 = df2.loc[common_index]
        
        # Calculate Percentage Change
        # (Price - Start) / Start * 100
        start1 = df1['Close'].iloc[0]
        start2 = df2['Close'].iloc[0]
        
        pct1 = ((df1['Close'] - start1) / start1 * 100).tolist()
        pct2 = ((df2['Close'] - start2) / start2 * 100).tolist()
        dates = [d.strftime('%Y-%m-%d') for d in common_index]
        
        return {
            "dates": dates,
            "series1": {"symbol": request.symbol1, "data": pct1},
            "series2": {"symbol": request.symbol2, "data": pct2}
        }
        
    except Exception as e:
        logger.error(f"Comparison error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/backtest")
async def backtest_strategy(request: SimulationRequest):
    """
    Simulate a trading strategy on historical data
    """
    try:
        logger.info(f"Backtesting {request.symbol} for period {request.period}")
        
        # Determine Initial Capital
        initial_capital = 70.0  # Default USD
        currency = "$"
        
        if request.symbol.endswith(".IS"):
            initial_capital = 500.0
            currency = "₺"
            
        # Fetch Data
        df = yf.Ticker(request.symbol).history(period=request.period)
        
        if df.empty:
            raise HTTPException(status_code=404, detail="No data found")
            
        # Indicators
        df.ta.sma(length=20, append=True)
        df.ta.rsi(length=14, append=True)
        
        # Simulation State
        balance = initial_capital
        position = 0  # Amount of shares
        trades = []
        equity_curve = [initial_capital]
        dates = [df.index[0].strftime('%Y-%m-%d')]
        
        # Iterate (skip first 20 for SMA)
        for i in range(20, len(df)):
            today = df.iloc[i]
            yesterday = df.iloc[i-1]
            date = df.index[i].strftime('%Y-%m-%d')
            price = today['Close']
            
            # Logic
            # Buy: Price > SMA20 AND RSI < 35 (Oversold -> Reversal)
            # Sell: Price < SMA20 OR RSI > 75 (Overbought)
            
            sma = today['SMA_20']
            rsi = today['RSI_14']
            
            # BUY SIGNAL
            if position == 0:
                if price > sma and rsi < 40: # Pullback entry attempt
                    shares = balance / price
                    cost = shares * price
                    balance -= cost
                    position = shares
                    trades.append({
                        "type": "BUY",
                        "date": date,
                        "price": price,
                        "value": cost
                    })
            
            # SELL SIGNAL
            elif position > 0:
                # Stop loss or Profit take logic could be added here
                if price < sma or rsi > 75:
                    revenue = position * price
                    balance += revenue
                    position = 0
                    trades.append({
                        "type": "SELL",
                        "date": date,
                        "price": price,
                        "value": revenue,
                        "pnl": revenue - trades[-1]['value'],
                        "pnl_percent": ((revenue - trades[-1]['value']) / trades[-1]['value']) * 100
                    })
            
            # Track Equity
            current_equity = balance + (position * price)
            equity_curve.append(current_equity)
            dates.append(date)
            
        # Final Liquidation for calculation
        final_equity = equity_curve[-1]
        total_return = ((final_equity - initial_capital) / initial_capital) * 100
        
        return {
            "initial_capital": initial_capital,
            "final_equity": final_equity,
            "total_return": total_return,
            "currency": currency,
            "trade_count": len([t for t in trades if t['type'] == 'SELL']),
            "equity_curve": equity_curve,
            "dates": dates,
            "trades": trades[-5:] # Last 5 trades
        }

    except Exception as e:
        logger.error(f"Backtest error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/simulation-data")
async def get_simulation_data(request: SimulationRequest):
    """
    Return raw price data for interactive trading simulation game
    """
    try:
        logger.info(f"Fetching simulation data for {request.symbol}")
        
        # Determine Initial Capital
        initial_capital = 70.0
        currency = "$"
        
        if request.symbol.upper().endswith(".IS"):
            initial_capital = 500.0
            currency = "₺"
        
        df = yf.Ticker(request.symbol).history(period=request.period)
        
        if df.empty:
            raise HTTPException(status_code=404, detail="No data found")
        
        # Return raw price data
        prices = []
        for index, row in df.iterrows():
            prices.append({
                "date": index.strftime('%Y-%m-%d'),
                "open": round(float(row['Open']), 2),
                "high": round(float(row['High']), 2),
                "low": round(float(row['Low']), 2),
                "close": round(float(row['Close']), 2),
                "volume": int(row['Volume'])
            })
        
        return {
            "symbol": request.symbol,
            "initial_capital": initial_capital,
            "currency": currency,
            "prices": prices
        }
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Simulation data error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

def perform_technical_analysis(df: pd.DataFrame, symbol: str) -> dict:
    """
    Perform comprehensive technical analysis on price data
    """
    
    # Calculate indicators using pandas_ta
    df.ta.rsi(length=14, append=True)
    df.ta.macd(append=True)
    df.ta.bbands(length=20, append=True)
    df.ta.sma(length=20, append=True)
    df.ta.sma(length=50, append=True)
    df.ta.sma(length=200, append=True)
    df.ta.ema(length=20, append=True)
    
    # Get latest values
    latest = df.iloc[-1]
    previous = df.iloc[-2]
    
    # 1. Market Structure & Trend Analysis
    trend_analysis = analyze_trend(df, latest)
    
    # 2. Pattern Recognition
    pattern_analysis = detect_patterns(df)
    
    # 3. Support & Resistance
    support_resistance = find_support_resistance(df, symbol)
    
    # 4. Indicator Interpretation
    indicator_analysis = interpret_indicators(df, latest)
    
    # 5. Candlestick Analysis
    candle_analysis = analyze_candlesticks(df)
    
    # Determine overall sentiment
    sentiment = determine_sentiment(trend_analysis, indicator_analysis, latest)
    
    # Generate summary
    summary = generate_summary(sentiment, latest, symbol)
    
    # Generate trade strategy
    strategy = generate_strategy(df, latest, support_resistance, sentiment, symbol)
    
    # Prepare findings
    findings = [
        {
            "title": "Market Structure & Trend",
            "content": trend_analysis
        },
        {
            "title": "Pattern Recognition",
            "content": pattern_analysis
        },
        {
            "title": "Support & Resistance",
            "content": support_resistance
        },
        {
            "title": "Indicator Interpretation",
            "content": indicator_analysis
        },
        {
            "title": "Candlestick Analysis",
            "content": candle_analysis
        }
    ]
    
    # Prepare chart data for frontend
    chart_data = prepare_chart_data(df)
    
    return {
        "sentiment": sentiment,
        "summary": summary,
        "findings": findings,
        "strategy": strategy,
        "chart_data": chart_data
    }


def prepare_chart_data(df: pd.DataFrame) -> dict:
    """Prepare OHLC data for candlestick chart"""
    # Get last 60 days for chart
    chart_df = df.tail(60)
    
    # Convert to list of dictionaries
    candles = []
    for index, row in chart_df.iterrows():
        candles.append({
            "x": index.strftime('%Y-%m-%d'),
            "o": float(row['Open']),
            "h": float(row['High']),
            "l": float(row['Low']),
            "c": float(row['Close'])
        })
    
    # Get indicator data
    indicators = {
        "sma20": chart_df.get('SMA_20', pd.Series()).fillna(0).tolist(),
        "sma50": chart_df.get('SMA_50', pd.Series()).fillna(0).tolist(),
        "rsi": chart_df.get('RSI_14', pd.Series()).fillna(50).tolist(),
        "dates": [d.strftime('%Y-%m-%d') for d in chart_df.index]
    }
    
    return {
        "candles": candles,
        "indicators": indicators
    }


def analyze_trend(df: pd.DataFrame, latest: pd.Series) -> str:
    """Analyze market trend"""
    sma20 = latest.get('SMA_20', 0)
    sma50 = latest.get('SMA_50', 0)
    sma200 = latest.get('SMA_200', 0)
    close = latest['Close']
    
    trend = []
    
    # Price vs Moving Averages
    if close > sma20 > sma50 > sma200:
        trend.append("Güçlü yükseliş trendi: Fiyat tüm hareketli ortalamaların üzerinde.")
    elif close < sma20 < sma50 < sma200:
        trend.append("Güçlü düşüş trendi: Fiyat tüm hareketli ortalamaların altında.")
    elif close > sma20:
        trend.append("Kısa vadeli yükseliş: Fiyat 20 SMA üzerinde.")
    else:
        trend.append("Kısa vadeli düşüş: Fiyat 20 SMA altında.")
    
    # Golden/Death Cross
    if sma50 > sma200:
        trend.append("Golden Cross aktif: 50 SMA, 200 SMA'nın üzerinde (uzun vadeli yükseliş sinyali).")
    elif sma50 < sma200:
        trend.append("Death Cross aktif: 50 SMA, 200 SMA'nın altında (uzun vadeli düşüş sinyali).")
    
    # Recent price action
    week_high = df['High'].tail(5).max()
    week_low = df['Low'].tail(5).min()
    position = (close - week_low) / (week_high - week_low) * 100
    
    trend.append(f"Son 5 günlük aralıkta fiyat %{position:.1f} seviyesinde.")
    
    return " ".join(trend)


def detect_patterns(df: pd.DataFrame) -> str:
    """Detect chart patterns"""
    patterns = []
    
    # Simple pattern detection
    recent_highs = df['High'].tail(20)
    recent_lows = df['Low'].tail(20)
    
    # Higher highs and higher lows (uptrend)
    if recent_highs.is_monotonic_increasing and recent_lows.is_monotonic_increasing:
        patterns.append("Yükselen trend: Ardışık yüksek zirveler ve dipler.")
    
    # Lower highs and lower lows (downtrend)
    elif recent_highs.is_monotonic_decreasing and recent_lows.is_monotonic_decreasing:
        patterns.append("Düşen trend: Ardışık düşük zirveler ve dipler.")
    
    # Consolidation
    volatility = df['Close'].tail(20).std()
    if volatility < df['Close'].tail(20).mean() * 0.02:
        patterns.append("Konsolidasyon fazı: Düşük volatilite, sıkışma gözlemleniyor.")
    
    if not patterns:
        patterns.append("Belirgin bir grafik formasyonu tespit edilmedi. Piyasa kararsız.")
    
    return " ".join(patterns)


def find_support_resistance(df: pd.DataFrame, symbol: str) -> str:
    """Identify key support levels"""
    recent_data = df.tail(60)
    
    # Simple Pivot Point Standard
    high = recent_data['High'].iloc[-1]
    low = recent_data['Low'].iloc[-1]
    close = recent_data['Close'].iloc[-1]
    
    pivot = (high + low + close) / 3
    r1 = 2 * pivot - low
    s1 = 2 * pivot - high
    r2 = pivot + (high - low)
    s2 = pivot - (high - low)
    
    # Find recent swing highs/lows
    swing_highs = recent_data['High'].nlargest(3).mean()
    swing_lows = recent_data['Low'].nsmallest(3).mean()

    currency = "₺" if ".IS" in symbol.upper() else "$"
    
    result = f"Kritik destek seviyeleri: {currency}{s1:.2f} (S1), {currency}{s2:.2f} (S2), {currency}{swing_lows:.2f} (swing low). "
    result += f"Kritik direnç seviyeleri: {currency}{r1:.2f} (R1), {currency}{r2:.2f} (R2), {currency}{swing_highs:.2f} (swing high). "
    result += f"Pivot point: {currency}{pivot:.2f}."
    
    return result


def interpret_indicators(df: pd.DataFrame, latest: pd.Series) -> str:
    """Interpret technical indicators"""
    rsi = latest.get('RSI_14', 50)
    macd = latest.get('MACD_12_26_9', 0)
    macd_signal = latest.get('MACDs_12_26_9', 0)
    macd_hist = latest.get('MACDh_12_26_9', 0)
    
    bb_upper = latest.get('BBU_20_2.0', 0)
    bb_lower = latest.get('BBL_20_2.0', 0)
    close = latest['Close']
    
    indicators = []
    
    # RSI Analysis
    if rsi > 70:
        indicators.append(f"RSI: {rsi:.1f} (aşırı alım bölgesi, düzeltme riski yüksek).")
    elif rsi < 30:
        indicators.append(f"RSI: {rsi:.1f} (aşırı satım bölgesi, toparlanma potansiyeli).")
    else:
        indicators.append(f"RSI: {rsi:.1f} (nötr bölge, dengeli momentum).")
    
    # MACD Analysis
    if macd > macd_signal and macd_hist > 0:
        indicators.append("MACD: Pozitif histogram, yükseliş momentumu güçleniyor.")
    elif macd < macd_signal and macd_hist < 0:
        indicators.append("MACD: Negatif histogram, düşüş momentumu güçleniyor.")
    else:
        indicators.append("MACD: Momentum değişim aşamasında.")
    
    # Bollinger Bands
    if close > bb_upper:
        indicators.append("Bollinger Bands: Fiyat üst bandın üzerinde (aşırı alım).")
    elif close < bb_lower:
        indicators.append("Bollinger Bands: Fiyat alt bandın altında (aşırı satım).")
    else:
        indicators.append("Bollinger Bands: Fiyat bantlar içinde (normal aralık).")
    
    return " ".join(indicators)


def analyze_candlesticks(df: pd.DataFrame) -> str:
    """Analyze recent candlestick patterns"""
    latest = df.iloc[-1]
    previous = df.iloc[-2]
    
    open_price = latest['Open']
    close = latest['Close']
    high = latest['High']
    low = latest['Low']
    
    body = abs(close - open_price)
    range_size = high - low
    
    candles = []
    
    # Bullish/Bearish
    if close > open_price:
        candles.append("Son mum: Yükseliş mumu (bullish).")
        
        # Strong bullish
        if body > range_size * 0.7:
            candles.append("Güçlü alım baskısı, gövde uzun.")
    else:
        candles.append("Son mum: Düşüş mumu (bearish).")
        
        # Strong bearish
        if body > range_size * 0.7:
            candles.append("Güçlü satış baskısı, gövde uzun.")
    
    # Doji
    if body < range_size * 0.1:
        candles.append("Doji formasyonu: Kararsızlık, trend değişimi olasılığı.")
    
    # Engulfing pattern
    if close > previous['Open'] and open_price < previous['Close']:
        candles.append("Bullish Engulfing pattern tespit edildi (güçlü yükseliş sinyali).")
    
    return " ".join(candles)


def determine_sentiment(trend: str, indicators: str, latest: pd.Series) -> str:
    """Determine overall market sentiment"""
    rsi = latest.get('RSI_14', 50)
    sma20 = latest.get('SMA_20', 0)
    close = latest['Close']
    
    bullish_signals = 0
    bearish_signals = 0
    
    # Trend signals
    if "yükseliş" in trend.lower():
        bullish_signals += 1
    if "düşüş" in trend.lower():
        bearish_signals += 1
    
    # RSI signals
    if rsi > 50:
        bullish_signals += 1
    else:
        bearish_signals += 1
    
    # Price vs SMA
    if close > sma20:
        bullish_signals += 1
    else:
        bearish_signals += 1
    
    if bullish_signals > bearish_signals:
        return "bullish"
    elif bearish_signals > bullish_signals:
        return "bearish"
    else:
        return "neutral"


def generate_summary(sentiment: str, latest: pd.Series, symbol: str) -> str:
    """Generate executive summary"""
    close = latest['Close']
    
    sentiment_text = {
        "bullish": "Güçlü yükseliş eğilimi",
        "bearish": "Güçlü düşüş eğilimi",
        "neutral": "Nötr piyasa durumu"
    }
    
    currency = "₺" if ".IS" in symbol.upper() else "$"
    
    return f"{symbol} için {sentiment_text[sentiment]} gözlemleniyor. Güncel fiyat: {currency}{close:.2f}. Teknik göstergeler ve trend analizi bu değerlendirmeyi destekliyor."


def generate_strategy(df: pd.DataFrame, latest: pd.Series, support_resistance: str, sentiment: str, symbol: str) -> dict:
    """Generate trading strategy"""
    close = latest['Close']
    atr = df['High'].tail(14).max() - df['Low'].tail(14).min()
    
    currency = "₺" if ".IS" in symbol.upper() else "$"
    
    # Extract support/resistance from text (simplified)
    # In production, you'd parse the actual values
    
    if sentiment == "bullish":
        entry = f"{currency}{close * 0.98:.2f} - {currency}{close * 1.00:.2f}"
        stop_loss = f"{currency}{close * 0.95:.2f}"
        take_profit = f"TP1: {currency}{close * 1.03:.2f} | TP2: {currency}{close * 1.06:.2f} | TP3: {currency}{close * 1.10:.2f}"
        risk_reward = "1:3.0"
    elif sentiment == "bearish":
        entry = f"{currency}{close * 1.00:.2f} - {currency}{close * 1.02:.2f} (short)"
        stop_loss = f"{currency}{close * 1.05:.2f}"
        take_profit = f"TP1: {currency}{close * 0.97:.2f} | TP2: {currency}{close * 0.94:.2f} | TP3: {currency}{close * 0.90:.2f}"
        risk_reward = "1:3.0"
    else:
        entry = "Bekle - Net sinyal yok"
        stop_loss = "N/A"
        take_profit = "N/A"
        risk_reward = "N/A"
    
    return {
        "entry": entry,
        "stopLoss": stop_loss,
        "takeProfit": take_profit,
        "riskReward": risk_reward
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
