export type RegionTree = Record<
  string,
  Record<string, Record<string, readonly string[]>>
>;

export const INDONESIA_REGIONS: RegionTree = {
  'Jawa Barat': {
    'Kabupaten Bogor': {
      Cisarua: ['Tugu Utara', 'Tugu Selatan', 'Cibeureum', 'Cilember', 'Kopo'],
      Ciampea: ['Benteng', 'Ciampea', 'Ciampea Udik', 'Cinangka', 'Bojong Rangkas'],
      Dramaga: ['Babakan', 'Dramaga', 'Ciherang', 'Sinarsari', 'Petir'],
      Megamendung: ['Cipayung Girang', 'Gadog', 'Megamendung', 'Sukagalih'],
      Cibinong: ['Cibinong', 'Nanggewer', 'Pakansari', 'Pondok Rajeg'],
    },
    'Kota Bogor': {
      'Bogor Barat': ['Balumbang Jaya', 'Bubulak', 'Cilendek Barat', 'Sindangbarang'],
      'Bogor Tengah': ['Babakan', 'Cibogor', 'Pabaton', 'Sempur'],
      'Bogor Selatan': ['Bondongan', 'Cikaret', 'Empang', 'Mulyaharja'],
    },
    'Kabupaten Bandung Barat': {
      Lembang: ['Cibodas', 'Cikole', 'Gudangkahuripan', 'Kayuambon', 'Lembang'],
      Parongpong: ['Cihanjuang', 'Cihideung', 'Ciwaruga', 'Karyawangi'],
      Cisarua: ['Jambudipa', 'Kertawangi', 'Pasirhalang', 'Tugumukti'],
    },
    'Kabupaten Bandung': {
      Pangalengan: ['Banjarsari', 'Lamajang', 'Margaluyu', 'Pangalengan', 'Warnasari'],
      Ciwidey: ['Ciwidey', 'Lebakmuncang', 'Nengkelan', 'Panundaan'],
      Pacet: ['Cikawao', 'Cikitu', 'Maruyung', 'Sukarame'],
    },
    'Kabupaten Garut': {
      Cikajang: ['Cibodas', 'Cikajang', 'Cikandang', 'Mekarsari'],
      Cisurupan: ['Balewangi', 'Cisurupan', 'Pakuwon', 'Tambakbaya'],
      Samarang: ['Cintaasih', 'Cintakarya', 'Samarang', 'Sukakarya'],
    },
    'Kabupaten Cianjur': {
      Pacet: ['Cipendawa', 'Ciputri', 'Gadog', 'Sukanagalih'],
      Cipanas: ['Cimacan', 'Cipanas', 'Palasari', 'Sindanglaya'],
    },
    'Kabupaten Sukabumi': {
      Sukaraja: ['Cisarua', 'Langensari', 'Pasirhalang', 'Sukaraja'],
      Kadudampit: ['Cikahuripan', 'Cipetir', 'Kadudampit', 'Sukamaju'],
    },
  },
  'Jawa Tengah': {
    'Kabupaten Wonosobo': {
      Kejajar: ['Dieng', 'Kejajar', 'Patakbanteng', 'Tambi'],
      Garung: ['Garung', 'Jengkol', 'Marong', 'Sendangsari'],
    },
    'Kabupaten Magelang': {
      Ngablak: ['Bandungrejo', 'Jogonayan', 'Ngablak', 'Pagergunung'],
      Pakis: ['Banyusidi', 'Ketundan', 'Pakis', 'Pogalan'],
    },
    'Kabupaten Brebes': {
      Wanasari: ['Klampok', 'Pesantunan', 'Sidamulya', 'Wanasari'],
      Larangan: ['Kamal', 'Larangan', 'Pamulihan', 'Sitanggal'],
    },
    'Kabupaten Temanggung': {
      Parakan: ['Caturanom', 'Depokharjo', 'Parakan Kauman', 'Traji'],
      Kledung: ['Canggal', 'Kledung', 'Kruwisan', 'Tlahab'],
    },
  },
  'Jawa Timur': {
    'Kota Batu': {
      Bumiaji: ['Bumiaji', 'Gunungsari', 'Pandanrejo', 'Punten', 'Tulungrejo'],
      Junrejo: ['Beji', 'Dadaprejo', 'Junrejo', 'Mojorejo'],
    },
    'Kabupaten Malang': {
      Pujon: ['Bendosari', 'Madiredo', 'Ngroto', 'Pujon Kidul'],
      Poncokusumo: ['Gubugklakah', 'Ngadas', 'Poncokusumo', 'Wonomulyo'],
    },
    'Kabupaten Kediri': {
      Pare: ['Bendo', 'Gedangsewu', 'Pare', 'Pelem', 'Tulungrejo'],
      Puncu: ['Asmorobangun', 'Gadungan', 'Puncu', 'Satak'],
    },
    'Kabupaten Jember': {
      Wuluhan: ['Ampel', 'Dukuhdempok', 'Kesilir', 'Tamansari'],
      Ambulu: ['Ambulu', 'Andongsari', 'Sabrang', 'Tegalsari'],
    },
  },
  'DI Yogyakarta': {
    'Kabupaten Sleman': {
      Pakem: ['Candibinangun', 'Hargobinangun', 'Pakembinangun', 'Purwobinangun'],
      Cangkringan: ['Argomulyo', 'Glagaharjo', 'Kepuharjo', 'Umbulharjo'],
    },
    'Kabupaten Kulon Progo': {
      Samigaluh: ['Banjarsari', 'Gerbosari', 'Ngargosari', 'Sidoharjo'],
      Nanggulan: ['Banyuroto', 'Donomulyo', 'Jatisarono', 'Wijimulyo'],
    },
  },
  Banten: {
    'Kabupaten Pandeglang': {
      Karangtanjung: ['Cigadung', 'Juhut', 'Kadumerak', 'Pagadungan'],
      Mandalawangi: ['Cikoneng', 'Curuglemo', 'Mandalawangi', 'Pari'],
    },
    'Kabupaten Serang': {
      Baros: ['Baros', 'Panyirapan', 'Sindangmandi', 'Sukamenak'],
      Ciomas: ['Cemplang', 'Cisitu', 'Pondok Kahuru', 'Ujungtebu'],
    },
  },
  'DKI Jakarta': {
    'Jakarta Selatan': {
      'Pasar Minggu': ['Cilandak Timur', 'Jati Padang', 'Kebagusan', 'Ragunan'],
      Jagakarsa: ['Ciganjur', 'Cipedak', 'Jagakarsa', 'Srengseng Sawah'],
    },
    'Jakarta Timur': {
      'Kramat Jati': ['Batu Ampar', 'Cawang', 'Cililitan', 'Kramat Jati'],
      Cipayung: ['Bambu Apus', 'Ceger', 'Cipayung', 'Munjul'],
    },
  },
  'Sumatera Utara': {
    'Kabupaten Karo': {
      Berastagi: ['Berastagi', 'Doulu', 'Gundaling I', 'Raya'],
      Kabanjahe: ['Gung Leto', 'Kaban', 'Ketaren', 'Lau Cimba'],
    },
    'Kabupaten Simalungun': {
      'Pematang Silimahuta': ['Naga Saribu', 'Saran Padang', 'Silimakuta Barat'],
      Purba: ['Hinalang', 'Purba Tongah', 'Tiga Runggu'],
    },
  },
  Lampung: {
    'Kabupaten Lampung Barat': {
      'Balik Bukit': ['Bahway', 'Kubu Perahu', 'Liwa', 'Padang Cahya'],
      Sekincau: ['Giham Sukamaju', 'Pampangan', 'Sekincau', 'Tiga Jaya'],
    },
    'Kabupaten Tanggamus': {
      Gisting: ['Banjar Manis', 'Gisting Atas', 'Gisting Bawah', 'Purwodadi'],
      Sumberejo: ['Argopeni', 'Dadapan', 'Margoyoso', 'Sumberejo'],
    },
  },
  'Sulawesi Selatan': {
    'Kabupaten Enrekang': {
      Alla: ['Bolo', 'Kalosi', 'Kambiolangi', 'Mata Allo'],
      Anggeraja: ['Bamba Puang', 'Cakke', 'Mataran', 'Tindalun'],
    },
    'Kabupaten Gowa': {
      Tinggimoncong: ['Bulu Ballea', 'Gantarang', 'Malino', 'Pattapang'],
      Tombolopao: ['Balassuka', 'Kanreapia', 'Pao', 'Tamaona'],
    },
  },
  Bali: {
    'Kabupaten Tabanan': {
      Baturiti: ['Antapan', 'Bangli', 'Baturiti', 'Candikuning', 'Perean'],
      Penebel: ['Buruan', 'Jatiluwih', 'Penebel', 'Senganan'],
    },
    'Kabupaten Bangli': {
      Kintamani: ['Batur Selatan', 'Batur Tengah', 'Kintamani', 'Songan A'],
    },
  },
};
