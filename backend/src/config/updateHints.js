import dns from 'dns';
dns.setServers(['8.8.8.8', '8.8.4.4']);

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Level from '../models/level.model.js';
import connectDB from './db.js';

dotenv.config();

const updatedHints = {
  1: [
    "🔍 Dikkat: 30. satıra bak — 'const [temperature, setTemperature] = useState(25)' yazıyor. Burada React sana iki şey veriyor: mevcut değeri okuyan 'temperature' ve onu güncelleyen 'setTemperature'. Şu an hangi fonksiyonu kullanıyorsun, hangisini kullanmıyorsun?",
    "💡 JavaScript'te 'const' ile tanımlanmış bir değişkene doğrudan '=' ile atama yapamazsın — bu zaten bir hata verir. Ama React'te izin verse bile sorun şu: butona tıkladığında ekran neden güncellenmiyor? Çünkü React'e 'bir şey değişti, yeniden çiz!' demiyorsun. Bunu söylemenin tek yolu setter fonksiyonunu çağırmak."
  ],
  2: [
    "🔍 178. satıra bak: 'fetchLogs();' çağrısından sonra kapanan '}' var, ondan sonra hemen ')' ile useEffect kapanıyor. İki parantez arasında bir şey eksik. Peki useEffect bu iki parantez arasına ne alabilir ki 'ne zaman çalışacağını' anlasın?",
    "💡 Döngünün mantığı şöyle: fetchLogs → setLogs çağrısı → React ekranı yeniden çizer → useEffect tekrar tetiklenir → fetchLogs → sonsuz döngü. Bunu kırmak için useEffect'e 'bak, izlemem gereken hiçbir değişken yok, sadece bir kez çalış' dedirtmen lazım. Bu talimatı useEffect'e nasıl iletirsin?"
  ],
  3: [
    "🔍 1. sorun için 5. satıra bak: 'let successCount = 0;' bileşen fonksiyonunun içinde tanımlı. React bu bileşeni her render ettiğinde bu satır yeniden çalışıyor ve sayaç sıfırlanıyor. Butona tıklayıp 1 yapıyorsun → render oluyor → tekrar 0. Hiç 3'e ulaşamıyor. Render'lar arasında değerini koruyan ama DOM güncellemesi tetiklemeyen bir React mekanizması aklına geliyor mu?",
    "🔍 2. sorun için 267. satırdaki useEffect'e bak: setInterval çalışıyor ama bu useEffect'ten hiç return yapılmıyor. React, useEffect'ten return edilen fonksiyonu bileşen kapandığında veya effect yeniden çalıştığında otomatik çağırır — buna 'cleanup' denir. setInterval'ı iptal etmek için setInterval'ın kardeş fonksiyonu ne?",
    "🔍 3. sorun için bağımlılık dizisine bak: useEffect şu an '[]' ile tanımlı, yani stabilized değişse bile yeniden çalışmıyor. Bağımlılık dizisine stabilized'ı ekle ve useEffect'in ilk satırına bir erken çıkış koşulu yaz — böylece reaktör kurtulduğunda zamanlayıcı hiç başlamaz."
  ]
};

const updateHints = async () => {
  try {
    await connectDB();

    for (const [levelNumber, hints] of Object.entries(updatedHints)) {
      const result = await Level.updateOne(
        { levelNumber: parseInt(levelNumber) },
        { $set: { hints } }
      );
      if (result.modifiedCount > 0) {
        console.log(`✅ Oda ${levelNumber} ipuçları güncellendi.`);
      } else {
        console.log(`⚠️  Oda ${levelNumber} bulunamadı veya zaten güncel.`);
      }
    }

    console.log('\n🎉 Tüm ipuçları başarıyla güncellendi. Kullanıcı verileri korundu.');
    mongoose.connection.close();
  } catch (error) {
    console.error('Güncelleme hatası:', error);
    process.exit(1);
  }
};

updateHints();
