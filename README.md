# 🎉 %100 Ücretsiz Teknik Analiz Platformu

**Neon Analyz** artık tamamen ücretsiz! OpenAI API yerine **yfinance** ve Python teknik analiz kütüphaneleri kullanıyor.

## ✨ Yeni Özellikler

### 💰 Tamamen Ücretsiz!
- ❌ OpenAI API maliyeti YOK
- ❌ API key gerekmez
- ✅ Sınırsız analiz
- ✅ Gerçek borsa verisi (yfinance)

### 📊 Teknik Analiz
- **RSI** (Relative Strength Index)
- **MACD** (Moving Average Convergence Divergence)
- **Bollinger Bands**
- **Moving Averages** (SMA 20/50/200, EMA 20)
- **Support/Resistance** levels
- **Pivot Points**
- **Candlestick Patterns**
- **Trend Analysis**

### 🌍 Desteklenen Piyasalar
- 🇺🇸 **ABD Hisse Senetleri**: AAPL, TSLA, GOOGL, MSFT, vb.
- 🪙 **Kripto**: BTC-USD, ETH-USD, vb.
- 🇹🇷 **Borsa İstanbul**: THYAO.IS, GARAN.IS, vb.
- 🌐 **Uluslararası**: Tüm Yahoo Finance sembolleri

## 🚀 Hızlı Başlangıç

### 1. Backend Kurulumu

```bash
cd "c:\Users\talha\OneDrive\Desktop\borsa grafik analiz\backend"

# Bağımlılıkları yükle
pip install -r requirements.txt

# Backend'i başlat
python main.py
```

Backend çalışıyor: `http://localhost:8000` ✅

### 2. Frontend Başlatma

**Yeni terminal:**

```bash
cd "c:\Users\talha\OneDrive\Desktop\borsa grafik analiz"

# Yerel sunucu
python -m http.server 8080
```

Frontend çalışıyor: `http://localhost:8080` ✅

### 3. Kullan!

1. Tarayıcıda `http://localhost:8080` aç
2. Hisse senedi sembolü gir (örn: AAPL, TSLA, THYAO.IS)
3. Periyot seç (1 ay, 3 ay, 6 ay, 1 yıl, 2 yıl)
4. "Analiz Et" butonuna tıkla
5. **Ücretsiz profesyonel analiz!** 🎉

## 📖 Kullanım Örnekleri

### ABD Hisse Senetleri
```
AAPL    - Apple
TSLA    - Tesla
GOOGL   - Google
MSFT    - Microsoft
AMZN    - Amazon
NVDA    - NVIDIA
```

### Kripto Paralar
```
BTC-USD  - Bitcoin
ETH-USD  - Ethereum
BNB-USD  - Binance Coin
```

### Borsa İstanbul
```
THYAO.IS  - Türk Hava Yolları
GARAN.IS  - Garanti BBVA
ISCTR.IS  - İş Bankası (C)
AKBNK.IS  - Akbank
```

## 🔧 Teknik Detaylar

### Backend Stack
```
Python 3.8+
├── FastAPI          # Web framework
├── yfinance         # Borsa verisi (ÜCRETSIZ!)
├── pandas           # Veri işleme
├── pandas-ta        # Teknik indikatörler
└── numpy            # Matematiksel hesaplamalar
```

### Analiz Süreci
1. **Veri Çekme**: yfinance ile gerçek zamanlı veri
2. **İndikatör Hesaplama**: RSI, MACD, Bollinger Bands, vb.
3. **Trend Analizi**: Moving averages, Golden/Death Cross
4. **Pattern Detection**: Yükseliş/düşüş trendleri, konsolidasyon
5. **Support/Resistance**: Pivot points, swing highs/lows
6. **Sentiment**: Bullish/Bearish/Neutral değerlendirme
7. **Trade Strategy**: Entry, Stop-Loss, Take-Profit önerileri

## 📊 API Endpoints

### POST /api/analyze-symbol
Hisse senedi analizi yap

**Request:**
```json
{
  "symbol": "AAPL",
  "period": "3mo"
}
```

**Response:**
```json
{
  "sentiment": "bullish",
  "summary": "AAPL için güçlü yükseliş eğilimi...",
  "findings": [
    {
      "title": "Market Structure & Trend",
      "content": "Güçlü yükseliş trendi..."
    },
    ...
  ],
  "strategy": {
    "entry": "$150.00 - $152.00",
    "stopLoss": "$145.00",
    "takeProfit": "TP1: $155 | TP2: $160 | TP3: $165",
    "riskReward": "1:3.0"
  }
}
```

## 💡 Avantajlar

### Önceki Versiyon (OpenAI)
- ❌ Her analiz: $0.03
- ❌ API key gerekli
- ❌ Maliyet arttıkça pahalı
- ✅ AI destekli analiz

### Yeni Versiyon (yfinance)
- ✅ **Tamamen ücretsiz**
- ✅ API key gerekmez
- ✅ Sınırsız kullanım
- ✅ Gerçek verilerle analiz
- ✅ Profesyonel teknik göstergeler

## 🌐 Deployment

### Backend Deployment
- **Render.com** (Ücretsiz tier)
- **Railway.app**
- **PythonAnywhere**
- **Heroku**

### Frontend Deployment
- **Vercel** (Önerilen)
- **Netlify**
- **GitHub Pages**
- **Cloudflare Pages**

**Önemli:** Deploy sonrası `script.js` içinde API URL'i güncelle:
```javascript
const API_URL = 'https://your-backend.com/api/analyze-symbol';
```

## 🔍 Örnek Analiz Çıktısı

```
Sembol: AAPL
Periyot: 3 Ay
Sentiment: Bullish (Yükseliş Eğilimi)

Summary:
AAPL için güçlü yükseliş eğilimi gözlemleniyor. 
Güncel fiyat: $150.25

Market Structure & Trend:
Güçlü yükseliş trendi: Fiyat tüm hareketli ortalamaların üzerinde.
Golden Cross aktif: 50 SMA, 200 SMA'nın üzerinde.

Indicator Interpretation:
RSI: 62.5 (nötr bölge, dengeli momentum)
MACD: Pozitif histogram, yükseliş momentumu güçleniyor
Bollinger Bands: Fiyat bantlar içinde (normal aralık)

Trade Strategy:
Entry: $147.25 - $150.25
Stop-Loss: $142.75
Take-Profit: TP1: $154.75 | TP2: $159.25 | TP3: $165.25
Risk/Reward: 1:3.0
```

## 🆘 Sorun Giderme

### "No data found for symbol"
- Sembol doğru mu? (örn: AAPL, TSLA, BTC-USD)
- Borsa İstanbul için `.IS` eklemeyi unutma (THYAO.IS)

### Backend çalışmıyor
```bash
# Bağımlılıkları kontrol et
pip install -r requirements.txt --upgrade

# Python versiyonu
python --version  # 3.8+ olmalı
```

### CORS hatası
- Backend çalışıyor mu? `http://localhost:8000/health`
- Frontend farklı portta mı? (8080)

## 📝 Lisans

Bu proje eğitim amaçlıdır ve tamamen ücretsizdir.

## ⚠️ Sorumluluk Reddi

Bu platform yalnızca eğitim amaçlıdır ve finansal tavsiye niteliği taşımaz. Yatırım kararlarınızı verirken profesyonel danışmanlık alınız.

---

**Neon Analyz - Free Technical Analysis Platform** © 2026

**%100 ÜCRETSİZ - Sınırsız Analiz!** 🚀
