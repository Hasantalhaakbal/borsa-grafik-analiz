# Backend API Kurulum ve Kullanım Rehberi

## 📋 Gereksinimler

- Python 3.8 veya üzeri
- OpenAI API Key (GPT-4o erişimi olan)
- pip (Python package manager)

## 🚀 Kurulum Adımları

### 1. Backend Klasörüne Git
```bash
cd "c:\Users\talha\OneDrive\Desktop\borsa grafik analiz\backend"
```

### 2. Virtual Environment Oluştur (Önerilen)
```bash
# Windows
python -m venv venv
venv\Scripts\activate

# Linux/Mac
python3 -m venv venv
source venv/bin/activate
```

### 3. Bağımlılıkları Yükle
```bash
pip install -r requirements.txt
```

### 4. Environment Dosyası Oluştur
```bash
# .env.example dosyasını kopyala
copy .env.example .env

# .env dosyasını düzenle ve OpenAI API key'ini ekle
```

`.env` dosyasını aç ve şunu değiştir:
```env
OPENAI_API_KEY=your-openai-api-key-here
```

Gerçek API key'inle değiştir:
```env
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxxxxxxxxxx
```

### 5. Backend'i Başlat
```bash
python main.py
```

veya

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Backend şu adreste çalışacak: `http://localhost:8000`

## 🧪 Test Et

### Health Check
Tarayıcıda aç:
```
http://localhost:8000/health
```

Şunu görmelisin:
```json
{"status": "healthy"}
```

### API Dokümantasyonu
FastAPI otomatik dokümantasyon sağlar:
```
http://localhost:8000/docs
```

## 🌐 Frontend'i Çalıştır

### 1. Yeni Terminal Aç

### 2. Frontend Klasörüne Git
```bash
cd "c:\Users\talha\OneDrive\Desktop\borsa grafik analiz"
```

### 3. Yerel Sunucu Başlat
```bash
# Python ile
python -m http.server 8080

# veya Node.js ile
npx serve -p 8080
```

### 4. Tarayıcıda Aç
```
http://localhost:8080
```

## 📊 Kullanım

1. **Grafik Yükle**: Bir borsa grafiği yükle
2. **Analiz Et**: "Analiz Et" butonuna tıkla
3. **Bekle**: AI analizi yapılıyor (10-30 saniye)
4. **Sonuçları Gör**: Detaylı teknik analiz görüntülenir

## 🔧 API Endpoints

### POST /api/analyze
Grafik analizi yap (Base64 image)

**Request:**
```json
{
  "image": "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
}
```

**Response:**
```json
{
  "sentiment": "bullish",
  "summary": "Güçlü yükseliş trendi...",
  "findings": [...],
  "strategy": {
    "entry": "1.2420 - 1.2450",
    "stopLoss": "1.2340",
    "takeProfit": "TP1: 1.2520 | TP2: 1.2580",
    "riskReward": "1:3.2"
  }
}
```

### POST /api/analyze-file
Grafik analizi yap (File upload)

**Request:** Multipart form data
**Response:** Aynı yapı

## ⚙️ Yapılandırma

### CORS Ayarları
`main.py` içinde CORS ayarlarını düzenle:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://yourdomain.com"],  # Production domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### OpenAI Model Ayarları
`main.py` içinde model parametrelerini değiştir:

```python
response = client.chat.completions.create(
    model="gpt-4o",           # Model
    max_tokens=2000,          # Maksimum token
    temperature=0.7           # Yaratıcılık (0-1)
)
```

## 🚀 Production Deployment

### Option 1: Render.com (Ücretsiz)

1. GitHub'a yükle
2. Render.com'da yeni Web Service oluştur
3. Repository'yi bağla
4. Environment variables ekle:
   - `OPENAI_API_KEY`
5. Build command: `pip install -r requirements.txt`
6. Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`

### Option 2: Railway.app

1. GitHub'a yükle
2. Railway.app'te yeni proje oluştur
3. Repository'yi bağla
4. Environment variables ekle
5. Otomatik deploy

### Option 3: DigitalOcean App Platform

1. GitHub'a yükle
2. DigitalOcean'da App oluştur
3. Repository'yi bağla
4. Environment variables ekle
5. Deploy

### Frontend Deployment

Frontend'i şu platformlarda deploy edebilirsin:
- **Vercel** (Önerilen)
- **Netlify**
- **GitHub Pages**
- **Cloudflare Pages**

**Önemli:** Frontend deploy ettikten sonra, `script.js` içindeki API URL'i güncelle:

```javascript
const API_URL = 'https://your-backend-url.com/api/analyze';
```

## 💰 Maliyet Tahmini

### OpenAI GPT-4o Pricing (2026)
- **Input**: ~$2.50 / 1M tokens
- **Output**: ~$10.00 / 1M tokens

### Ortalama Analiz Maliyeti
- Görsel: ~1000 tokens
- Prompt: ~500 tokens
- Response: ~1500 tokens
- **Toplam**: ~3000 tokens = **$0.03 per analysis**

100 analiz = ~$3
1000 analiz = ~$30

## 🔒 Güvenlik

### API Key Güvenliği
- ✅ API key'i `.env` dosyasında sakla
- ✅ `.env` dosyasını `.gitignore`'a ekle
- ✅ Backend'de API key'i sakla (frontend'de ASLA)
- ✅ Production'da environment variables kullan

### Rate Limiting (Gelecek özellik)
```python
from slowapi import Limiter

limiter = Limiter(key_func=get_remote_address)

@app.post("/api/analyze")
@limiter.limit("10/minute")
async def analyze_chart(request: AnalysisRequest):
    ...
```

## 🐛 Sorun Giderme

### "OPENAI_API_KEY not set" Hatası
- `.env` dosyasını oluşturdun mu?
- API key doğru mu?
- Backend'i yeniden başlat

### CORS Hatası
- Backend çalışıyor mu?
- CORS ayarları doğru mu?
- Frontend ve backend farklı portlarda mı?

### "Failed to parse AI response" Hatası
- OpenAI API'si düzgün yanıt vermiyor
- Prompt'u kontrol et
- Log'lara bak: `logger.error(f"AI Response: {ai_response}")`

### Timeout Hatası
- Görsel çok büyük olabilir
- İnternet bağlantısı yavaş olabilir
- OpenAI API yavaş yanıt veriyor

## 📝 Loglar

Backend logları görmek için:
```bash
# Terminal'de backend çalışırken
# Her istek loglanır:
# INFO: Received analysis request
# INFO: Calling OpenAI GPT-4o...
# INFO: Received response from OpenAI
# INFO: Analysis completed successfully
```

## 🎯 Sonraki Adımlar

1. ✅ Backend'i test et
2. ✅ Frontend ile entegre et
3. ✅ Gerçek grafik ile dene
4. 🔄 Production'a deploy et
5. 🔄 Rate limiting ekle
6. 🔄 Analytics ekle
7. 🔄 Kullanıcı hesapları ekle

---

**Sorular?** Backend çalışmazsa hata mesajlarını paylaş!
