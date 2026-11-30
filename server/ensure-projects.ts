import { db, pool } from "./db";
import { projects } from "@shared/schema";
import { PROJECTS_SEED } from "@shared/projects-seed";

// Eski demo tohumundan (scripts/seed.ts) gelen proje başlıkları.
// Tablo yalnızca bunları içeriyorsa gerçek projelerle değiştirilir.
const DEMO_TITLES = new Set([
  "E-Ticaret Chatbot",
  "Veri Analizi Dashboard",
  "Doğal Dil İşleme Sistemi",
  // Netlify demo veri seti (olur da kullanılmışsa)
  "fasheone.com",
  "AI Müşteri Destek Botu",
]);

function realProjectRows() {
  return PROJECTS_SEED.map((p, index) => ({
    title: p.n,
    titleEn: p.n,
    description: p.tr.d,
    descriptionEn: p.en.d,
    link: p.u,
    image: null,
    category: p.tr.t,
    categoryEn: p.en.t,
    orderIndex: index,
  }));
}

// EN sütunları eksikse ekle (db:push çalıştırılmamış olma ihtimaline karşı,
// güvenli/idempotent). Sütunlar zaten varsa hiçbir şey yapmaz.
async function ensureEnColumns() {
  await pool.query(`
    ALTER TABLE projects ADD COLUMN IF NOT EXISTS title_en text;
    ALTER TABLE projects ADD COLUMN IF NOT EXISTS description_en text;
    ALTER TABLE projects ADD COLUMN IF NOT EXISTS category_en varchar(100);
  `);
}

// —— Sonradan eklenen projeler ——
// Canlı sitede projeler admin panelden yönetildiği için seed listesi yalnızca
// boş veritabanında kullanılır. Yeni bir projeyi canlıya kod ile eklemek için
// buraya bir kayıt eklenir: sunucu açılışında BİR KEZ eklenir (anahtar
// `site_migrations` tablosuna yazılır). Admin panelden silinirse ya da sırası
// değiştirilirse sonraki açılışlarda yeniden eklenmez / dokunulmaz.
type AddedProject = {
  key: string; // benzersiz, bir kez uygulanır
  afterLink?: string; // bu bağlantılı projenin hemen arkasına yerleşir; yoksa sona
  position?: number; // verilirse tam bu sıraya yerleşir (0 = en başa); afterLink'ten önceliklidir
  row: {
    title: string;
    titleEn: string | null;
    description: string;
    descriptionEn: string | null;
    link: string;
    category: string;
    categoryEn: string | null;
  };
};

export const ADDED_PROJECTS: AddedProject[] = [
  {
    key: "proje:turkiye-ekonomi-paneli",
    afterLink: "https://otonavlun.com",
    row: {
      title: "TÜRKİYE EKONOMİ PANELİ",
      titleEn: "TÜRKİYE ECONOMY DASHBOARD",
      description:
        "Türkiye ekonomisinin nabzı tek ekranda: canlı döviz, altın, BIST ve emtia fiyatlarının yanında enflasyon, politika faizi, büyüme, işsizlik, rezervler, bütçe, CDS, cari denge, konut, turizm ve dış borç verileri grafiklerle ve resmî kaynaklarla. Ücretsiz; telefona uygulama olarak yüklenebilir.",
      descriptionEn:
        "The pulse of Türkiye's economy on one screen: live FX, gold, BIST and commodity prices alongside inflation, policy rate, growth, unemployment, reserves, budget, CDS, current account, housing, tourism and external debt — with charts and official sources. Free, and installable on your phone as an app.",
      link: "https://turkiyeekonomisi.netlify.app",
      category: "Ekonomi / Veri",
      categoryEn: "Economy / Data",
    },
  },
  // Listenin en başına eklenenler (sırayla 0, 1, 2).
  {
    key: "proje:ligmatik",
    position: 0,
    row: {
      title: "Ligmatik",
      titleEn: "Ligmatik",
      description:
        "Amatör lig ve turnuvaları tek yerden yönetin: fikstür, canlı skor, puan durumu, gol krallığı ve ceza tabloları maç olayları girildikçe kendiliğinden güncellenir. Halı saha tesisleri, şirket ve okul ligleri ile e-spor organizatörleri için; 70 branşı destekler ve paylaşıma hazır görseller üretir.",
      descriptionEn:
        "Run amateur leagues and tournaments from one place: fixtures, live scores, standings, top scorers and discipline tables update themselves as match events are entered. For five-a-side venues, company and school leagues and e-sports organizers; supports 70 sports and produces share-ready visuals.",
      link: "https://ligmatik.com",
      category: "Spor / Lig Yönetimi",
      categoryEn: "Sports / League Management",
    },
  },
  {
    key: "proje:rankrota",
    position: 1,
    row: {
      title: "RankRota",
      titleEn: "RankRota",
      description:
        "Alıcılar sorduğunda önerilen marka siz olun. RankRota ürününüze dayalı, doğrulanmış rehber yazılar yayınlar, bağlamsal editoryal backlink kurar ve markanızın Google, ChatGPT, Claude, Gemini ve Perplexity'deki görünürlüğünü her hafta izler.",
      descriptionEn:
        "Be the brand that gets recommended when buyers ask. RankRota publishes fact-checked guides grounded in your product, builds contextual editorial backlinks and tracks your brand's visibility on Google, ChatGPT, Claude, Gemini and Perplexity every week.",
      link: "https://rankrota.com",
      category: "Pazarlama / SEO",
      categoryEn: "Marketing / SEO",
    },
  },
  {
    key: "proje:iptvht",
    position: 2,
    row: {
      title: "IPTVHT",
      titleEn: "IPTVHT",
      description:
        "IPTV ile dünya televizyonlarını canlı izleyin, yayını kendi dilinizde dinleyin.",
      descriptionEn:
        "Watch world television live over IPTV and listen to the broadcast in your own language.",
      link: "https://translateiptv.com",
      category: "Canlı Çeviri / TV",
      categoryEn: "Live Translation / TV",
    },
  },
  {
    key: "proje:postaist",
    position: 0,
    row: {
      title: "Postaist",
      titleEn: "Postaist",
      description: "İşlemsel e-postaları API veya SMTP ile gönderin. Ajans panelinden teslimat sorunlarını, kotaları ve maliyetleri takip edin.",
      descriptionEn: "Send transactional emails via API or SMTP. Track delivery issues, quotas and costs from the agency dashboard.",
      link: "https://postaist.com",
      category: "İşlemsel e-posta",
      categoryEn: "Transactional email",
    },
  },
  {
    key: "proje:faturaist",
    position: 1,
    row: {
      title: "Faturaist",
      titleEn: "Faturaist",
      description: "GİB e-Arşiv portalı üzerinden kontörsüz fatura kesin. Cari hesap, kasa, banka ve stok kayıtlarını tek panelden yönetin.",
      descriptionEn: "Issue e-Archive invoices through Türkiye’s Revenue Administration portal without prepaid credits. Manage accounts, cash, banking and inventory from one dashboard.",
      link: "https://faturaist.com",
      category: "Ön muhasebe",
      categoryEn: "Accounting",
    },
  },
  {
    key: "proje:tedarikist",
    position: 2,
    row: {
      title: "Tedarikist",
      titleEn: "Tedarikist",
      description: "Satın alma taleplerini, teklifleri, e-ihaleleri, siparişleri ve sözleşmeleri aynı çalışma alanında yönetin.",
      descriptionEn: "Manage purchase requests, quotes, electronic tenders, orders and contracts in one workspace.",
      link: "https://tedarikist.com",
      category: "Satın alma ve e-ihale",
      categoryEn: "Procurement and e-tendering",
    },
  },
  {
    key: "proje:podcastyap",
    position: 3,
    row: {
      title: "Podcastyap",
      titleEn: "Podcastyap",
      description: "Yazıları, web sayfalarını veya PDF’leri iki sesli Türkçe podcast’e dönüştürün. Senaryoyu düzenleyin ve sesleri seçin.",
      descriptionEn: "Turn articles, web pages or PDFs into two-voice Turkish podcasts. Edit the script and choose the voices.",
      link: "https://podcastyap.com",
      category: "Podcast ve ses",
      categoryEn: "Podcast and audio",
    },
  },
];

// Bağlantıları karşılaştırmak için sadeleştirir (protokol, www, sondaki / ve
// büyük/küçük harf farkı yok sayılır).
export function normalizeLink(link: string | null | undefined): string {
  return (link || "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/+$/, "");
}

async function ensureAddedProjects() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS site_migrations (
      key text PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT now()
    );
  `);

  for (const item of ADDED_PROJECTS) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      // Anahtarı yazmayı dener; zaten varsa (daha önce uygulandıysa ya da
      // başka bir sunucu kopyası şu an uyguluyorsa) hiçbir şey yapmaz.
      const claimed = await client.query(
        "INSERT INTO site_migrations (key) VALUES ($1) ON CONFLICT (key) DO NOTHING RETURNING key",
        [item.key],
      );
      if (claimed.rowCount === 0) {
        await client.query("ROLLBACK");
        continue;
      }

      const { rows } = await client.query<{ link: string | null; order_index: number }>(
        "SELECT link, order_index FROM projects",
      );
      const target = normalizeLink(item.row.link);
      if (rows.some((r) => normalizeLink(r.link) === target)) {
        // Proje zaten listede (ör. admin panelden elle eklenmiş) — çiftleme.
        await client.query("COMMIT");
        console.log(`ℹ️  [projects] "${item.row.title}" zaten listede, eklenmedi.`);
        continue;
      }

      const anchor = item.afterLink
        ? rows.find((r) => normalizeLink(r.link) === normalizeLink(item.afterLink))
        : undefined;
      const maxOrder = rows.reduce((m, r) => Math.max(m, r.order_index), -1);
      const position =
        typeof item.position === "number"
          ? Math.max(0, Math.min(item.position, maxOrder + 1))
          : anchor
            ? anchor.order_index + 1
            : maxOrder + 1;

      // Araya yerleştirmek için arkadaki projeleri bir sıra kaydır.
      await client.query(
        "UPDATE projects SET order_index = order_index + 1 WHERE order_index >= $1",
        [position],
      );
      await client.query(
        `INSERT INTO projects
           (title, title_en, description, description_en, link, image, category, category_en, order_index)
         VALUES ($1, $2, $3, $4, $5, NULL, $6, $7, $8)`,
        [
          item.row.title,
          item.row.titleEn,
          item.row.description,
          item.row.descriptionEn,
          item.row.link,
          item.row.category,
          item.row.categoryEn,
          position,
        ],
      );
      await client.query("COMMIT");
      console.log(`✅ [projects] "${item.row.title}" ${position}. sıraya eklendi.`);
    } catch (error) {
      await client.query("ROLLBACK").catch(() => {});
      console.error(`❌ [projects] "${item.row.title}" eklenemedi:`, error);
    } finally {
      client.release();
    }
  }
}

// Sunucu açılışında çağrılır. Projeler tablosu boşsa ya da yalnızca eski demo
// projelerini içeriyorsa, gerçek 32 projeyi (kullanıcının verdiği sırayla,
// TR/EN) yükler. Kullanıcı kendi projelerini eklediyse / sıralamayı
// değiştirdiyse dokunmaz; böylece admin paneldeki düzenlemeler korunur.
export async function ensureProjectsSeeded() {
  try {
    await ensureEnColumns();

    const existing = await db.select().from(projects);
    const titles = existing.map((p) => p.title);
    console.log(
      `🔍 [projects] ${existing.length} proje bulundu: ${JSON.stringify(titles)}`,
    );

    const isEmpty = existing.length === 0;
    const isDemoOnly =
      existing.length > 0 && existing.every((p) => DEMO_TITLES.has(p.title));

    if (!isEmpty && !isDemoOnly) {
      // Gerçek/kullanıcı tarafından yönetilen veri var — HİÇBİR ŞEYE DOKUNMA.
      // Sıralama, başlık, silme/ekleme gibi admin panelde yapılan düzenlemeler
      // korunur; açılışta seed'e göre yeniden düzenleme YAPILMAZ.
      console.log(
        "ℹ️  [projects] Kullanıcı verisi mevcut — admin düzenlemeleri korunuyor, dokunulmadı.",
      );
    } else {
      if (isDemoOnly) {
        console.log("🧹 [projects] Demo projeler siliniyor...");
        await db.delete(projects);
      }

      await db.insert(projects).values(realProjectRows());
      console.log(
        `✅ [projects] ${PROJECTS_SEED.length} gerçek proje yüklendi.`,
      );
    }

    // Sonradan eklenen projeleri (her biri yalnızca bir kez) yerleştir.
    await ensureAddedProjects();
  } catch (error) {
    // Açılışı bloklamamak için hatayı yalnızca logla (ama görünür olsun).
    console.error("❌ [projects] Otomatik yükleme başarısız:", error);
  }
}
