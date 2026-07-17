> ⚠️ **Not:** Bu proje bir yapay zeka (Claude) tarafından, kullanıcının yönlendirmeleriyle geliştirilmiştir.

# easyCover — Cover Letter Generator

easyCover, iş başvurularınız için yapay zeka ile **kişiye özel, hazır gönderilebilir ön yazı (cover letter)** oluşturan basit bir web uygulamasıdır.

İş ilanını ve özgeçmişinizi (CV) verirsiniz, easyCover ikisini birbirine bağlayarak size özel bir ön yazı yazar.

## Neler Yapabilirsiniz?

- İş ilanını yapıştırın
- Özgeçmişinizi yapıştırın **veya PDF olarak yükleyin** (sistem PDF içindeki metni otomatik okur)
- 4 farklı tondan birini seçin: **Profesyonel, Startup, Samimi, Kendinden Emin**
- "Generate" butonuna basın — ön yazı ekranda gerçek zamanlı olarak yazılır
- Beğendiğiniz sonucu **kopyalayın**, **PDF olarak indirin** veya **yeniden oluşturun**

Hesap oluşturmaya, giriş yapmaya gerek yoktur. Uygulama tamamen ücretsiz çalışacak şekilde ayarlanmıştır (Google Gemini'nin ücretsiz API kotasını kullanır).

## Nasıl Çalıştırılır?

1. Bağımlılıkları yükleyin:
   ```bash
   npm install
   ```
2. `.env.example` dosyasını `.env` (veya `.env.local`) olarak kopyalayın ve içine ücretsiz bir Gemini API anahtarı ekleyin:
   - Anahtarı şuradan alabilirsiniz: https://aistudio.google.com/apikey
   - Aldığınız anahtarı `GEMINI_API_KEY=` satırına yapıştırın
3. Geliştirme sunucusunu başlatın:
   ```bash
   npm run dev
   ```
4. Tarayıcıda [http://localhost:3000](http://localhost:3000) adresini açın.

Ana sayfadaki **"Open Dashboard"** veya **"Start Free"** butonuna tıklayarak doğrudan uygulamayı kullanmaya başlayabilirsiniz.

## Bilinmesi Gerekenler

- Ücretsiz Gemini API kotasının dakika/gün başına istek limitleri vardır. Çok sık art arda deneme yaparsanız kısa süreliğine hata alabilirsiniz — bu durumda birkaç saniye bekleyip **"Retry"** butonuna basmanız yeterlidir.
- Girdiğiniz iş ilanı ve özgeçmiş bilgileri bir hesapta saklanmaz; yalnızca ön yazı oluşturmak için kullanılır.
