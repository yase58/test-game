import type { EvidenceLabel, Site } from './types';

/**
 * Prototype content. Fictional composite site based on features documented at
 * Göktürk elite memorial complexes (e.g. Kül Tigin, Bilge Kağan).
 * Written from the night-session fact check (ideas/05-FINAL-iz.md §4–5);
 * NOT yet reviewed by an archaeologist or Turkologist.
 */
export const LABELS: Record<EvidenceLabel, { name: string; color: string; hint: string }> = {
  attested: { name: 'Kanıtlı', color: '#2e7d32', hint: 'Kazılarda ve kaynaklarda belgelenmiş.' },
  inference: { name: 'Çıkarım', color: '#b26a00', hint: 'Kanıta dayalı ama yoruma açık.' },
  legend: { name: 'Efsane', color: '#6a1b9a', hint: 'Anlatıdır; toprak bunu kanıtlayamaz.' },
  model: { name: 'Model', color: '#455a64', hint: 'Kazı mantığını gösteren örnek; bu alana özgü kayıt değil.' },
};

export const MEMORIAL_SITE: Site = {
  id: 'memorial-1',
  name: 'Anıt Alanı I (kurgusal)',
  intro:
    'Moğolistan bozkırında, Göktürk dönemine ait bir anıt alanı. Yukarıdan aşağıya beş katman kazacaksın. ' +
    'Her katmandan önce ipucunu oku, ne çıkacağını tahmin et ve tahminine fırça darbesi yatır.',
  startingStrokes: 20,
  layers: [
    {
      id: 'tile',
      soilName: 'Çim ve rüzgâr tozu',
      soilColor: '#8d7b5a',
      nearColor: '#9c5f3f',
      clue: 'Çimin hemen altında kırmızımsı, kavisli pişmiş toprak parçaları görünüyor.',
      cards: [
        { id: 'tile', label: 'Çatı kiremidi' },
        { id: 'sherd', label: 'Çanak çömlek kırığı' },
        { id: 'unclear', label: 'Belirsiz' },
      ],
      answer: 'tile',
      nearClue: 'Bir parçanın kenarında, bir sonrakiyle üst üste binmek için yapılmış bir çıkıntı var.',
      findLook: 'Çıkıntılı, kavisli pişmiş toprak parçaları',
      findColor: '#a0522d',
      findRect: { col: 3, row: 4, cols: 6, rows: 4 },
      label: 'attested',
      reveal: 'Çatı kiremidi',
      explanation:
        'Büyük Göktürk anıt alanlarında kiremit çatılı bir yapı bulunurdu. Yapı çöktükten sonra kiremitler ' +
        'yüzeye yakın katmanlara dağılır. Kavisli parça tek başına çömlek de olabilirdi: çıkıntı ikinci ipucuydu.',
    },
    {
      id: 'robber',
      soilName: 'Gevşek, koyu dolgu',
      soilColor: '#5d4a36',
      nearColor: '#3e3024',
      clue: 'Koyu ve gevşek bir dolgu, alttaki katmanları kesip aşağı iniyor. İçinde yeni görünümlü bir demir çivi var.',
      cards: [
        { id: 'robber', label: 'Soyguncu çukuru' },
        { id: 'posthole', label: 'Direk deliği' },
        { id: 'hearth', label: 'Ocak' },
      ],
      answer: 'robber',
      nearClue: 'Dolguda farklı dönemlerden karışık parçalar var: kiremit, taş yongası, çivi.',
      findLook: 'Karışık dolgu: kiremit, taş yongası, demir çivi',
      findColor: '#2b221a',
      findRect: { col: 4, row: 2, cols: 4, rows: 9 },
      label: 'model',
      reveal: 'Soyguncu çukuru',
      explanation:
        'Sonradan açılan bir çukur, kendinden önceki katmanları keser. Soyguncular buluntuları yerinden ' +
        'kopardığı için o bilgi kalıcı olarak kaybolur. Bu, kazı mantığını gösteren bir modeldir; ' +
        'bu alana özgü bir kayıt değildir.',
    },
    {
      id: 'statue',
      soilName: 'Yıkıntı katmanı: taş ve moloz',
      soilColor: '#7a7468',
      nearColor: '#9a9488',
      clue: 'Pürüzsüz yüzeyli, yontulmuş bir granit parçası. Kıvrımlı bir biçim seçiliyor.',
      cards: [
        { id: 'statue', label: 'İnsan heykeli' },
        { id: 'balbal', label: 'Balbal taşı' },
        { id: 'stele', label: 'Yazıt taşı' },
      ],
      answer: 'statue',
      nearClue: 'Bir el görünüyor: önünde bir kabı kavrıyor.',
      findLook: 'Bir kabı tutan yontulmuş el',
      findColor: '#b0aaa0',
      findRect: { col: 2, row: 6, cols: 6, rows: 5 },
      label: 'attested',
      reveal: 'İnsan heykeli',
      explanation:
        'Göktürk anıt alanlarında, çoğu zaman elinde bir kap tutan insan heykelleri bulunur. ' +
        'Balballar ise genellikle kaba, az işlenmiş dikili taşlardır; yazıt taşında ise yazı beklenir.',
    },
    {
      id: 'carving',
      soilName: 'Yıkıntı katmanı, alt kısım',
      soilColor: '#6b6458',
      nearColor: '#857c6c',
      clue: 'Aşınmış bir taşın üzerinde bir hayvan figürü seçiliyor. Baş kısmı kırık.',
      cards: [
        { id: 'wolf', label: 'Kurt (Aşina soyu)' },
        { id: 'ram', label: 'Koç' },
        { id: 'unclear', label: 'Belirsiz' },
      ],
      answer: 'unclear',
      nearClue: 'Gövde ve bacaklar görünüyor; baş ve kuyruk yok. Yanında yazı ya da başka bir işaret yok.',
      findLook: 'Başı ve kuyruğu eksik, aşınmış dört ayaklı bir hayvan',
      findColor: '#9e9585',
      findRect: { col: 5, row: 3, cols: 5, rows: 4 },
      label: 'legend',
      reveal: 'Belirsiz: tek ipucu yetmiyor',
      explanation:
        'Aşina soyunun bir dişi kurttan geldiği anlatısı Çin kaynaklarında geçen bir efsanedir. ' +
        'Aşınmış bir hayvanı kurt diye tanımlamak için ikinci bir kanıt gerekir (net bir baş, yazıt, başka figürler). ' +
        'İnanç nereye bakacağını söyler; orada ne olduğunu kanıtlamaz.',
    },
    {
      id: 'tortoise',
      soilName: 'Taban: sıkışmış toprak',
      soilColor: '#6e5a40',
      nearColor: '#8a8070',
      clue: 'Üst yüzüne dikdörtgen bir yuva oyulmuş, büyük bir taş blok.',
      cards: [
        { id: 'tortoise', label: 'Kaplumbağa kaide' },
        { id: 'millstone', label: 'Değirmen taşı' },
        { id: 'altar', label: 'Sunak taşı' },
      ],
      answer: 'tortoise',
      nearClue: 'Taşın yan yüzünde pul pul oyma desenler var.',
      findLook: 'Yan yüzü pul desenli, üstü yuvalı taş blok',
      findColor: '#8f8a80',
      findRect: { col: 2, row: 7, cols: 8, rows: 5 },
      label: 'attested',
      reveal: 'Kaplumbağa kaide',
      explanation:
        'Kül Tigin ve Bilge Kağan anıt alanlarında yazıtlı taşlar kaplumbağa biçimli kaidelere oturtulmuştu. ' +
        'Yuva, yazıt taşının nerede durduğunu gösterir.',
    },
  ],
};

/** Shown on the final map. */
export const SITE_PLAN_NOTES: { label: EvidenceLabel; text: string }[] = [
  {
    label: 'attested',
    text: 'Büyük anıt alanlarında balbal sıraları çoğu zaman doğuya doğru uzanır; Kül Tigin\'de sıra kilometrelerce sürer.',
  },
  {
    label: 'attested',
    text: 'Çin kaynakları (Zhou shu), kağanın çadırının doğuya, gün doğusuna açıldığını yazar.',
  },
  {
    label: 'inference',
    text: 'Balbal sırasının yönünü bu gün doğusu inancına bağlamak bir çıkarımdır.',
  },
  {
    label: 'inference',
    text: 'Balballar basit mezar taşı değildir; anlamları tartışmalıdır. Yazıtlar bazılarını yenilen düşmanlarla ilişkilendirir.',
  },
];
