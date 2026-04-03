export interface LocationData {
  name: string;
  districts: {
    name: string;
    blocks: string[];
  }[];
}

export const locationsData: LocationData[] = [
  {
    name: "Andhra Pradesh",
    districts: [
      {
        name: "Anantapur",
        blocks: ["Anantapur", "Guntakal", "Hindupur", "Kalyandurg", "Rayadurg"],
      },
      {
        name: "Chittoor",
        blocks: ["Chittoor", "Tirupati", "Puttur", "Madanapalle", "Palamaner"],
      },
      {
        name: "East Godavari",
        blocks: ["Kakinada", "Rajahmundry", "Amalapuram", "Peddapuram", "Tuni"],
      },
      {
        name: "Guntur",
        blocks: ["Guntur", "Tenali", "Narasaraopet", "Bapatla", "Macherla"],
      },
      {
        name: "Krishna",
        blocks: ["Vijayawada", "Machilipatnam", "Gudiwada", "Gudivada", "Nuzvid"],
      },
      {
        name: "Kurnool",
        blocks: ["Kurnool", "Nandyal", "Adoni", "Banganapalle", "Dhone"],
      },
    ],
  },
  {
    name: "Bihar",
    districts: [
      {
        name: "Patna",
        blocks: ["Patna Sadar", "Danapur", "Masaurhi", "Paliganj", "Phulwari Sharif", "Barh", "Bikram", "Bakhtiarpur", "Belchhi", "Fatuha", "Khusrupur", "Athmalgola", "Dulhin Bazar", "Pandarak", "Maner", "Sampatchak", "Ghoswari", "Bihta", "Barh", "Naubatpur"],
      },
      {
        name: "Gaya",
        blocks: ["Gaya Sadar", "Bodh Gaya", "Tekari", "Wazirganj", "Tikari", "Konch", "Muhra", "Gurua", "Dobhi", "Banke Bazar", "Imamganj", "Barachatti", "Sherghati", "Atri", "Fatehpur", "Amas", "Tankuppa", "Gandaki", "Paraiya", "Mohanpur"],
      },
      {
        name: "Muzaffarpur",
        blocks: ["Muzaffarpur Sadar", "Sadar West", "Kanti", "Marwan", "Minapur", "Motipur", "Bochaha", "Sahebganj", "Paroo", "Gaighat", "Aurai", "Katra", "Sakra", "Saraiya", "Mehsi", "Mushahari", "Bandra", "Kurhani", "Muraul"],
      },
      {
        name: "Bhagalpur",
        blocks: ["Bhagalpur Sadar", "Navgachia", "Sultanganj", "Kahalgaon", "Sabour", "Pirpainti", "Sanhaula", "Gauradih", "Nathnagar", "Goradih", "Bihpur", "Ismailpur", "Jagdishpur", "Rangrachowk", "Narayanpur", "Colgong"],
      },
      {
        name: "Darbhanga",
        blocks: ["Darbhanga Sadar", "Laheriasarai", "Hayaghat", "Singhwara", "Benipur", "Biraul", "Jale", "Hanuman Nagar", "Kiratpur", "Ghanshyampur", "Bahadurpur", "Kusheshwar Asthan", "Alinagar", "Manigachhi", "Tardih", "Gaura Bauram"],
      },
      {
        name: "Siwan",
        blocks: ["Siwan Sadar", "Barharia", "Goriakothi", "Hussainganj", "Raghunathpur", "Darauli", "Basantpur", "Mairwa", "Daraundha", "Pachrukhi", "Siswan", "Andar", "Bhagwanpur Hat", "Lakri Nabiganj", "Rameshwar Nagar"],
      },
      {
        name: "Saran",
        blocks: ["Chapra Sadar", "Marhaura", "Revelganj", "Sonepur", "Dighwara", "Amnour", "Mashrakh", "Panapur", "Ekma", "Lahladpur", "Dariyapur", "Taraiya", "Ishupur", "Baniyapur", "Parsa", "Jalalpur", "Garkha", "Madhaura"],
      },
      {
        name: "Vaishali",
        blocks: ["Hajipur Sadar", "Lalganj", "Mahua", "Raghopur", "Mahnar", "Chehra Kalan", "Bidupur", "Jandaha", "Patepur", "Sahdai Buzurg", "Desari", "Rajapakar", "Bhagwanpur", "Goraul", "Vaishali", "Mahua"],
      },
      {
        name: "Gopalganj",
        blocks: ["Gopalganj Sadar", "Hathua", "Kuchaykot", "Barauli", "Uchkagaon", "Bhorey", "Pach Deori", "Sidhwalia", "Manjha", "Katiya", "Thawe", "Vijaypur", "Baikunthpur", "Deoria", "Katra Bajar"],
      },
      {
        name: "East Champaran",
        blocks: ["Motihari Sadar", "Areraj", "Sugauli", "Pipra", "Raxaul", "Dhaka", "Ramgarhwa", "Chakia", "Pakri Dayal", "Harsidhi", "Ghorasahan", "Madhuban", "Sundarpur", "Kesariya", "Turkaulia", "Phenhara", "Narkatiaganj", "Motipur"],
      },
      {
        name: "West Champaran",
        blocks: ["Bettiah Sadar", "Narkatiaganj", "Chanpatia", "Lauriya", "Shikarpur", "Ramnagar", "Mainatand", "Jogapatti", "Majhaulia", "Madhubani", "Pipraich", "Nautan", "Bagaha", "Gaunaha", "Chautarwa", "Thakurganj", "Lokahi"],
      },
      {
        name: "Samastipur",
        blocks: ["Samastipur Sadar", "Dalsinghsarai", "Patori", "Rosera", "Tajpur", "Warisnagar", "Mohiuddinnagar", "Kalyanpur", "Ujiarpur", "Bithan", "Khanpur", "Pusa", "Bibhutipur", "Vidyapatinagar", "Dhanwaru", "Sarairanjan"],
      },
      {
        name: "Begusarai",
        blocks: ["Begusarai Sadar", "Teghra", "Bakhri", "Barauni", "Sahebpur Kamal", "Cheria Bariarpur", "Matihani", "Balia", "Bachwara", "Mansurchak", "Bhagwanpur", "Dandari", "Barahiya", "Naya Gaon", "Garhpura", "Begusarai", "Chhorahi"],
      },
      {
        name: "Katihar",
        blocks: ["Katihar Sadar", "Korha", "Barari", "Kadwa", "Falka", "Mansahi", "Amdabad", "Hasanganj", "Pranpur", "Barsoi", "Azamnagar", "Balrampur", "Kursela", "Manihari", "Sameli", "Fardiha", "Dandkhora"],
      },
      {
        name: "Purnia",
        blocks: ["Purnia Sadar", "Kasba", "Jalali", "Banmankhi", "Baisi", "Dhamdaha", "Golaghati", "Srinagar", "Rupauli", "Krityanand Nagar", "Amour", "Bhawanipore", "Jokihat", "Dagarua", "Rupahi", "Hariharganj"],
      },
      {
        name: "Araria",
        blocks: ["Araria Sadar", "Raniganj", "Forbesganj", "Narpatganj", "Bhargama", "Sikti", "Palasi", "Jokihat", "Kursakanta", "Pathargama", "Raghopur", "Farakpur", "Balwa", "Narayanpatna"],
      },
      {
        name: "Kishanganj",
        blocks: ["Kishanganj Sadar", "Thakurganj", "Bahadurganj", "Terhagachh", "Dighalbank", "Pothia", "Kochadhamin", "Alinagar", "Tesra", "Chhatua", "Bahadurganj", "Kishanganj"],
      },
      {
        name: "Madhepura",
        blocks: ["Madhepura Sadar", "Alamnagar", "Bihariganj", "Uda-Kishunganj", "Gwalpara", "Singheshwar", "Puraini", "Ghailar", "Chausa", "Kumarkhand", "Murliganj", "Shankarpur", "Gamharia"],
      },
      {
        name: "Saharsa",
        blocks: ["Saharsa Sadar", "Simri Bakhtiyarpur", "Mahishi", "Kahara", "Salkhua", "Nirmali", "Bangoan", "Sonbarsa", "Patarghat", "Chauki", "Matsya", "Sattar Kataiya"],
      },
      {
        name: "Supaul",
        blocks: ["Supaul Sadar", "Triveniganj", "Chhatapur", "Pipra", "Birpur", "Kishanpur", "Raghopur", "Dumri", "Marauna", "Basantpur", "Nirmali", "Bhaptiahi", "Sukhpur"],
      },
      {
        name: "Madhubani",
        blocks: ["Madhubani Sadar", "Jhanjharpur", "Laukahi", "Babubarhi", "Kaluahi", "Pandaul", "Andhrathari", "Benipatti", "Bisfi", "Jainagar", "Phulparas", "Harlakhi", "Ladania", "Ghoghardiha", "Rajnagar", "Khajauli", "Kiratpur", "Basopatti", "Ghanshyampur", "Keoti"],
      },
      {
        name: "Sitamarhi",
        blocks: ["Sitamarhi Sadar", "Belsand", "Dumra", "Pupri", "Sonbarsa", "Nanpur", "Bajpatti", "Parsauni", "Riga", "Majorganj", "Sursand", "Bathnaha", "Parihar", "Bokhara", "Runni Saidpur", "Suppi"],
      },
      {
        name: "Sheohar",
        blocks: ["Sheohar Sadar", "Piprahi", "Purnahiya", "Tariyani", "Dumri", "Chhauri", "Saraigarh Bhoptia", "Marwan", "Basantpur"],
      },
      {
        name: "Munger",
        blocks: ["Munger Sadar", "Jamalpur", "Suryagarha", "Bariarpur", "Haveli Kharagpur", "Sangrampur", "Tarapur", "Dharhara", "Tetia Bamber", "Asarganj", "Lakhisarai"],
      },
      {
        name: "Khagaria",
        blocks: ["Khagaria Sadar", "Gogri", "Mansi", "Parbatta", "Alauli", "Beldaur", "Chautham", "Balbhadrapur", "Bakhtiarpur", "Sonbarsa"],
      },
      {
        name: "Jamui",
        blocks: ["Jamui Sadar", "Jhajha", "Sikandra", "Chakai", "Gidhaur", "Khaira", "Sono", "Laxmipur", "Barhat", "Kewati", "Barhat", "Nawada"],
      },
      {
        name: "Banka",
        blocks: ["Banka Sadar", "Amarpur", "Katoria", "Chandan", "Bounsi", "Fullidumar", "Barahat", "Belhar", "Dhoraiya", "Rajoun", "Chandan", "Sultanganj"],
      },
      {
        name: "Nawada",
        blocks: ["Nawada Sadar", "Hisua", "Rajauli", "Narhat", "Akbarpur", "Warisaliganj", "Kauakol", "Pakribarwan", "Mesis", "Kashichak", "Nardiganj", "Govindpur", "Roh", "Narhat", "Sirdala"],
      },
      {
        name: "Aurangabad",
        blocks: ["Aurangabad Sadar", "Barun", "Deo", "Madanpur", "Rafiganj", "Navinagar", "Daudnagar", "Obra", "Kutumba", "Goh", "Dev", "Daudnagar", "Rafiganj"],
      },
      {
        name: "Rohtas",
        blocks: ["Sasaram Sadar", "Dehri-on-Sone", "Tilouthu", "Nokha", "Sanjhauli", "Kaimur", "Chenari", "Akorhi", "Nauhatta", "Sandesh", "Nasriganj", "Kochas", "Surajpura", "Vikramganj", "Karakat", "Dawath", "Kochas"],
      },
      {
        name: "Bhojpur",
        blocks: ["Arrah Sadar", "Jagdishpur", "Koilwar", "Barhara", "Shahpur", "Udwantnagar", "Bihiya", "Garhani", "Agiaon", "Piro", "Charpokhari", "Sahar", "Barhara"],
      },
      {
        name: "Buxar",
        blocks: ["Buxar Sadar", "Dumraon", "Kesath", "Chakki", "Rajpur", "Nawanagar", "Simri", "Brahmpur", "Itarhi", "Chougama", "Nawanagar"],
      },
      {
        name: "Kaimur",
        blocks: ["Bhabhua Sadar", "Mohania", "Ramgarh", "Durgawati", "Adhaura", "Babhani", "Chainpur", "Chand", "Bhagwanpur", "Mohanpur", "Chand", "Kudra"],
      },
      {
        name: "Jehanabad",
        blocks: ["Jehanabad Sadar", "Makhdumpur", "Ghoshi", "Kako", "Modanganj", "Hulasganj", "Ratni Faridpur", "Ghosi", "Makhdumpur"],
      },
      {
        name: "Arwal",
        blocks: ["Arwal Sadar", "Kurtha", "Kaler", "Karpi", "Obra", "Suryapura", "Kund", "Gobindpur", "Sarvapalli", "Silav"],
      },
      {
        name: "Nalanda",
        blocks: ["Bihar Sharif Sadar", "Rajgir", "Hilsa", "Islampur", "Asthawan", "Ben", "Ekangarsarai", "Silao", "Pawapuri", "Sarmera", "Giriak", "Rahui", "Parbalpur", "Katrisarai", "Karai Parsurai", "Bind", "Noorsarai", "Tharthari", "Nagarnausa", "Rajgir"],
      },
      {
        name: "Lakhisarai",
        blocks: ["Lakhisarai Sadar", "Ramgarh Chowk", "Halsi", "Barahiya", "Suryagarha", "Pipariya", "Bela", "Chanan", "Halsi", "Lakhisarai"],
      },
      {
        name: "Sheikhpura",
        blocks: ["Sheikhpura Sadar", "Barari", "Ghat Kusumba", "Chepura", "Patorsa", "Ariari", "Ghat Kusumba", "Sheikhpura"],
      },
    ],
  },
  {
    name: "Chhattisgarh",
    districts: [
      {
        name: "Raipur",
        blocks: ["Raipur Sadar", "Dhamtari", "Arang", "Tilda", "Abhanpur"],
      },
      {
        name: "Bilaspur",
        blocks: ["Bilaspur Sadar", "Takhatpur", "Masturi", "Kota", "Pathalgaon"],
      },
      {
        name: "Durg",
        blocks: ["Durg Sadar", "Bhilai", "Risali", "Patna", "Gurur"],
      },
      {
        name: "Korba",
        blocks: ["Korba Sadar", "Katghora", "Pali", "Chhuri", "Kartala"],
      },
      {
        name: "Rajnandgaon",
        blocks: ["Rajnandgaon Sadar", "Dongargaon", "Chhuikhadan", "Manpur", "Khairagarh"],
      },
    ],
  },
  {
    name: "Gujarat",
    districts: [
      {
        name: "Ahmedabad",
        blocks: ["Ahmedabad City", "Daskroi", "Dholka", "Sanand", "Viramgam"],
      },
      {
        name: "Surat",
        blocks: ["Surat City", "Palsana", "Chorasi", "Olpad", "Kamrej"],
      },
      {
        name: "Vadodara",
        blocks: ["Vadodara City", "Dabhoi", "Savli", "Padra", "Karjan"],
      },
      {
        name: "Rajkot",
        blocks: ["Rajkot City", "Wankaner", "Jetpur", "Morbi", "Gondal"],
      },
      {
        name: "Bhavnagar",
        blocks: ["Bhavnagar City", "Sihor", "Gariadhar", "Mahuva", "Palitana"],
      },
      {
        name: "Junagadh",
        blocks: ["Junagadh City", "Mangrol", "Veraval", "Keshod", "Manavadar"],
      },
    ],
  },
  {
    name: "Haryana",
    districts: [
      {
        name: "Gurgaon",
        blocks: ["Gurgaon City", "Farrukhnagar", "Pataudi", "Sohna", "Badshahpur"],
      },
      {
        name: "Faridabad",
        blocks: ["Faridabad City", "Ballabgarh", "Palwal", "Hodal", "Hathin"],
      },
      {
        name: "Karnal",
        blocks: ["Karnal City", "Indri", "Gharaunda", "Nilokheri", "Assandh"],
      },
      {
        name: "Ambala",
        blocks: ["Ambala City", "Ambala Cantt", "Barara", "Naraingarh", "Saha"],
      },
      {
        name: "Rohtak",
        blocks: ["Rohtak City", "Meham", "Kalanaur", "Sampla", "Lakhan Majra"],
      },
    ],
  },
  {
    name: "Himachal Pradesh",
    districts: [
      {
        name: "Shimla",
        blocks: ["Shimla Urban", "Shimla Rural", "Rampur", "Jubbal", "Kotkhai"],
      },
      {
        name: "Dharamshala",
        blocks: ["Dharamshala", "Kangra", "Palampur", "Nurpur", "Dehra Gopipur"],
      },
      {
        name: "Mandi",
        blocks: ["Mandi Sadar", "Sundernagar", "Karsog", "Jogindernagar", "Sarkaghat"],
      },
      {
        name: "Kullu",
        blocks: ["Kullu Sadar", "Manali", "Naggar", "Banjar", "Ani"],
      },
      {
        name: "Solan",
        blocks: ["Solan Sadar", "Nalagarh", "Baddi", "Kasauli", "Arki"],
      },
    ],
  },
  {
    name: "Jharkhand",
    districts: [
      {
        name: "Ranchi",
        blocks: ["Ranchi Sadar", "Kanke", "Namkum", "Ormanjhi", "Khalari"],
      },
      {
        name: "Jamshedpur",
        blocks: ["Jamshedpur Sadar", "Ghatshila", "Musabani", "Patamda", "Dhalbhumgarh"],
      },
      {
        name: "Dhanbad",
        blocks: ["Dhanbad Sadar", "Jharia", "Giridih", "Tundi", "Baghmara"],
      },
      {
        name: "Bokaro",
        blocks: ["Bokaro Sadar", "Chas", "Gomia", "Jaridih", "Kasmar"],
      },
      {
        name: "Hazaribag",
        blocks: ["Hazaribag Sadar", "Barhi", "Keredari", "Barkagaon", "Ichak"],
      },
    ],
  },
  {
    name: "Karnataka",
    districts: [
      {
        name: "Bangalore Urban",
        blocks: ["Bangalore North", "Bangalore South", "Bangalore East", "Yelahanka", "Kengeri"],
      },
      {
        name: "Mysore",
        blocks: ["Mysore City", "Hunsur", "Nanjangud", "T. Narasipura", "Piriyapatna"],
      },
      {
        name: "Hubli-Dharwad",
        blocks: ["Hubli City", "Dharwad City", "Kalghatgi", "Kundgol", "Annigeri"],
      },
      {
        name: "Mangalore",
        blocks: ["Mangalore City", "Puttur", "Bantwal", "Sulya", "Belthangady"],
      },
      {
        name: "Bellary",
        blocks: ["Bellary City", "Hospet", "Sandur", "Kampli", "Siruguppa"],
      },
      {
        name: "Gulbarga",
        blocks: ["Gulbarga City", "Afzalpur", "Chitapur", "Aland", "Sedam"],
      },
    ],
  },
  {
    name: "Kerala",
    districts: [
      {
        name: "Thiruvananthapuram",
        blocks: ["Thiruvananthapuram City", "Neyyattinkara", "Attingal", "Varkala", "Nedumangad"],
      },
      {
        name: "Ernakulam",
        blocks: ["Kochi City", "Aluva", "Paravur", "Kanayannur", "Kothamangalam"],
      },
      {
        name: "Kozhikode",
        blocks: ["Kozhikode City", "Vatakara", "Koyilandy", "Quilandy", "Thamarassery"],
      },
      {
        name: "Thrissur",
        blocks: ["Thrissur City", "Chavakkad", "Kodungallur", "Irinjalakuda", "Kunnamkulam"],
      },
      {
        name: "Kollam",
        blocks: ["Kollam City", "Karunagappally", "Punalur", "Kottarakkara", "Pathanapuram"],
      },
    ],
  },
  {
    name: "Madhya Pradesh",
    districts: [
      {
        name: "Bhopal",
        blocks: ["Bhopal City", "Huzur", "Phanda", "Berasia", "Fanda"],
      },
      {
        name: "Indore",
        blocks: ["Indore City", "Mhow", "Depalpur", "Sanwer", "Hatod"],
      },
      {
        name: "Jabalpur",
        blocks: ["Jabalpur City", "Patan", "Sihora", "Shahpura", "Panagar"],
      },
      {
        name: "Gwalior",
        blocks: ["Gwalior City", "Morar", "Lashkar", "Dabra", "Bhitarwar"],
      },
      {
        name: "Ujjain",
        blocks: ["Ujjain City", "Mahidpur", "Tarana", "Khachrod", "Nagda"],
      },
      {
        name: "Sagar",
        blocks: ["Sagar City", "Bina", "Khurai", "Makronia", "Rahatgarh"],
      },
    ],
  },
  {
    name: "Maharashtra",
    districts: [
      {
        name: "Mumbai",
        blocks: ["Mumbai City", "Mumbai Suburban", "Andheri", "Borivali", "Kurla"],
      },
      {
        name: "Pune",
        blocks: ["Pune City", "Haveli", "Mulshi", "Baramati", "Junnar"],
      },
      {
        name: "Nagpur",
        blocks: ["Nagpur City", "Hingna", "Kamptee", "Umred", "Kalmeshwar"],
      },
      {
        name: "Nashik",
        blocks: ["Nashik City", "Malegaon", "Sinnar", "Igatpuri", "Dindori"],
      },
      {
        name: "Aurangabad",
        blocks: ["Aurangabad City", "Paithan", "Gangapur", "Kannad", "Soegaon"],
      },
      {
        name: "Thane",
        blocks: ["Thane City", "Kalyan", "Bhiwandi", "Ambernath", "Shahapur"],
      },
    ],
  },
  {
    name: "Odisha",
    districts: [
      {
        name: "Bhubaneswar",
        blocks: ["Bhubaneswar Sadar", "Khordha", "Jatni", "Bolgarh", "Balianta"],
      },
      {
        name: "Cuttack",
        blocks: ["Cuttack Sadar", "Baranga", "Nischintakoili", "Mahanga", "Salepur"],
      },
      {
        name: "Sambalpur",
        blocks: ["Sambalpur Sadar", "Rengali", "Burla", "Hirakud", "Dhankauda"],
      },
      {
        name: "Rourkela",
        blocks: ["Rourkela Sadar", "Rajgangpur", "Lathikata", "Kuarmunda", "Birmitrapur"],
      },
      {
        name: "Berhampur",
        blocks: ["Berhampur Sadar", "Chatrapur", "Gopalpur", "Hinjilicut", "Khallikote"],
      },
    ],
  },
  {
    name: "Punjab",
    districts: [
      {
        name: "Ludhiana",
        blocks: ["Ludhiana City", "Khanna", "Samrala", "Jagraon", "Raikot"],
      },
      {
        name: "Amritsar",
        blocks: ["Amritsar City", "Ajnala", "Baba Bakala", "Tarn Taran", "Patti"],
      },
      {
        name: "Jalandhar",
        blocks: ["Jalandhar City", "Phillaur", "Nakodar", "Shahkot", "Lohian Khas"],
      },
      {
        name: "Patiala",
        blocks: ["Patiala City", "Rajpura", "Nabha", "Samana", "Patran"],
      },
      {
        name: "Bathinda",
        blocks: ["Bathinda City", "Muktsar", "Talwandi Sabo", "Rampura Phul", "Goniana"],
      },
    ],
  },
  {
    name: "Rajasthan",
    districts: [
      {
        name: "Jaipur",
        blocks: ["Jaipur City", "Sanganer", "Amber", "Chomu", "Phagi"],
      },
      {
        name: "Jodhpur",
        blocks: ["Jodhpur City", "Bilara", "Phalodi", "Pipar City", "Osian"],
      },
      {
        name: "Udaipur",
        blocks: ["Udaipur City", "Nathdwara", "Kherwara", "Jhadol", "Rishabhdev"],
      },
      {
        name: "Kota",
        blocks: ["Kota City", "Ladpura", "Sangod", "Kaithoon", "Itawa"],
      },
      {
        name: "Ajmer",
        blocks: ["Ajmer City", "Kishangarh", "Pushkar", "Nasirabad", "Sarwar"],
      },
      {
        name: "Bikaner",
        blocks: ["Bikaner City", "Nokha", "Shri Dungargarh", "Churu", "Sujangarh"],
      },
    ],
  },
  {
    name: "Tamil Nadu",
    districts: [
      {
        name: "Chennai",
        blocks: ["Chennai City", "Tambaram", "Sholinganallur", "Ambattur", "Anna Nagar"],
      },
      {
        name: "Coimbatore",
        blocks: ["Coimbatore City", "Pollachi", "Mettupalayam", "Sulur", "Madukkarai"],
      },
      {
        name: "Madurai",
        blocks: ["Madurai City", "Melur", "Vadipatti", "Periyakulam", "Usilampatti"],
      },
      {
        name: "Salem",
        blocks: ["Salem City", "Attur", "Mettur", "Omalur", "Yercaud"],
      },
      {
        name: "Tiruchirappalli",
        blocks: ["Tiruchirappalli City", "Manachanallur", "Lalgudi", "Thuraiyur", "Musiri"],
      },
      {
        name: "Tirunelveli",
        blocks: ["Tirunelveli City", "Palayamkottai", "Tenkasi", "Ambasamudram", "Sankarankovil"],
      },
    ],
  },
  {
    name: "Telangana",
    districts: [
      {
        name: "Hyderabad",
        blocks: ["Hyderabad City", "Secunderabad", "Miyapur", "LB Nagar", "Kukatpally"],
      },
      {
        name: "Warangal",
        blocks: ["Warangal City", "Hanamkonda", "Kazipet", "Narsampet", "Mallampalli"],
      },
      {
        name: "Karimnagar",
        blocks: ["Karimnagar City", "Jagtial", "Manthani", "Huzurabad", "Peddapalli"],
      },
      {
        name: "Nizamabad",
        blocks: ["Nizamabad City", "Kamareddy", "Bodhan", "Armoor", "Balkonda"],
      },
      {
        name: "Khammam",
        blocks: ["Khammam City", "Kothagudem", "Palvancha", "Bhadrachalam", "Madhira"],
      },
    ],
  },
  {
    name: "Uttar Pradesh",
    districts: [
      {
        name: "Lucknow",
        blocks: ["Lucknow City", "Mohanlalganj", "Malihabad", "Bakshi Ka Talab", "Kakori"],
      },
      {
        name: "Agra",
        blocks: ["Agra City", "Fatehabad", "Sadar", "Etmadpur", "Kheragarh"],
      },
      {
        name: "Varanasi",
        blocks: ["Varanasi City", "Pindra", "Sevapuri", "Chiraigaon", "Arazila"],
      },
      {
        name: "Allahabad",
        blocks: ["Allahabad City", "Phulpur", "Handia", "Soraon", "Bara"],
      },
      {
        name: "Meerut",
        blocks: ["Meerut City", "Mawana", "Sardhana", "Mawana Kalan", "Parikshitgarh"],
      },
      {
        name: "Kanpur",
        blocks: ["Kanpur City", "Bithoor", "Ghatampur", "Bilhaur", "Sadar"],
      },
      {
        name: "Bareilly",
        blocks: ["Bareilly City", "Bareilly Cantt", "Aonla", "Baheri", "Faridpur"],
      },
    ],
  },
  {
    name: "West Bengal",
    districts: [
      {
        name: "Kolkata",
        blocks: ["Kolkata City", "Baranagar", "Dum Dum", "Rajarhat", "Gariahat"],
      },
      {
        name: "Howrah",
        blocks: ["Howrah City", "Bally", "Uluberia", "Shyampur", "Amta"],
      },
      {
        name: "North 24 Parganas",
        blocks: ["Barasat", "Bidhannagar", "Habra", "Bongaon", "Gobardanga"],
      },
      {
        name: "South 24 Parganas",
        blocks: ["Alipore", "Jadavpur", "Sonarpur", "Baruipur", "Diamond Harbour"],
      },
      {
        name: "Bardhaman",
        blocks: ["Bardhaman City", "Asansol", "Durgapur", "Raniganj", "Kulti"],
      },
      {
        name: "Siliguri",
        blocks: ["Siliguri City", "Matigara", "Phansidewa", "Kharibari", "Naxalbari"],
      },
    ],
  },
  {
    name: "Uttarakhand",
    districts: [
      {
        name: "Dehradun",
        blocks: ["Dehradun City", "Vikasnagar", "Doiwala", "Chakrata", "Rishikesh"],
      },
      {
        name: "Haridwar",
        blocks: ["Haridwar City", "Roorkee", "Laksar", "Bhagwanpur", "Jwalapur"],
      },
      {
        name: "Nainital",
        blocks: ["Nainital City", "Haldwani", "Ramnagar", "Ranikhet", "Almora"],
      },
      {
        name: "Almora",
        blocks: ["Almora City", "Ranikhet", "Dwarahat", "Bageshwar", "Kausani"],
      },
      {
        name: "Tehri Garhwal",
        blocks: ["Tehri City", "New Tehri", "Devprayag", "Narendra Nagar", "Ghansali"],
      },
    ],
  },
  {
    name: "Assam",
    districts: [
      {
        name: "Guwahati",
        blocks: ["Guwahati City", "Kamrup", "Rangia", "Hajo", "Chhaygaon"],
      },
      {
        name: "Dibrugarh",
        blocks: ["Dibrugarh City", "Naharkatia", "Chabua", "Tingkhong", "Moran"],
      },
      {
        name: "Jorhat",
        blocks: ["Jorhat City", "Titabor", "Majuli", "Teok", "Golaghat"],
      },
      {
        name: "Silchar",
        blocks: ["Silchar City", "Lakhipur", "Katigorah", "Udarbond", "Borkhola"],
      },
      {
        name: "Tezpur",
        blocks: ["Tezpur City", "Gohpur", "Balipara", "Biswanath", "Helem"],
      },
    ],
  },
  {
    name: "Jammu and Kashmir",
    districts: [
      {
        name: "Srinagar",
        blocks: ["Srinagar City", "Ganderbal", "Budgam", "Pampore", "Pulwama"],
      },
      {
        name: "Jammu",
        blocks: ["Jammu City", "Kathua", "Udhampur", "Reasi", "Rajouri"],
      },
      {
        name: "Anantnag",
        blocks: ["Anantnag City", "Kulgam", "Shopian", "Pulwama", "Bijbehara"],
      },
      {
        name: "Baramulla",
        blocks: ["Baramulla City", "Sopore", "Kupwara", "Bandipora", "Handwara"],
      },
      {
        name: "Leh",
        blocks: ["Leh City", "Khaltse", "Diskit", "Nyoma", "Durbuk"],
      },
    ],
  },
  {
    name: "Goa",
    districts: [
      {
        name: "North Goa",
        blocks: ["Panaji", "Mapusa", "Bicholim", "Pernem", "Tiswadi"],
      },
      {
        name: "South Goa",
        blocks: ["Margao", "Vasco da Gama", "Ponda", "Salcete", "Quepem"],
      },
      {
        name: "Bardez",
        blocks: ["Mapusa", "Calangute", "Baga", "Anjuna", "Siolim"],
      },
    ],
  },
  {
    name: "Tripura",
    districts: [
      {
        name: "Agartala",
        blocks: ["Agartala City", "Bishalgarh", "Jirania", "Mohanpur", "Teliamura"],
      },
      {
        name: "Dharmanagar",
        blocks: ["Dharmanagar City", "Kailashahar", "Panisagar", "Kanchanpur", "Chammanpur"],
      },
      {
        name: "Udaipur",
        blocks: ["Udaipur City", "Amarpur", "Gomati", "Matabari", "Raima Valley"],
      },
    ],
  },
  {
    name: "Manipur",
    districts: [
      {
        name: "Imphal",
        blocks: ["Imphal East", "Imphal West", "Thoubal", "Bishnupur", "Kakching"],
      },
      {
        name: "Churachandpur",
        blocks: ["Churachandpur City", "Lamka", "Tipaimukh", "Henglep", "Thanlon"],
      },
      {
        name: "Thoubal",
        blocks: ["Thoubal City", "Yairipok", "Kakching", "Heirok", "Wangjing"],
      },
    ],
  },
  {
    name: "Meghalaya",
    districts: [
      {
        name: "Shillong",
        blocks: ["Shillong City", "East Khasi Hills", "Sohra", "Mawkyrwat", "Nongpoh"],
      },
      {
        name: "Tura",
        blocks: ["Tura City", "West Garo Hills", "Ampati", "Resubelpara", "Williamnagar"],
      },
      {
        name: "Jowai",
        blocks: ["Jowai City", "West Jaintia Hills", "Amlarem", "Laskein", "Thadlaskein"],
      },
    ],
  },
  {
    name: "Nagaland",
    districts: [
      {
        name: "Kohima",
        blocks: ["Kohima City", "Dimapur", "Mokokchung", "Tuensang", "Wokha"],
      },
      {
        name: "Dimapur",
        blocks: ["Dimapur City", "Chumoukedima", "Kuhuboto", "Medziphema", "Nuiland"],
      },
      {
        name: "Mokokchung",
        blocks: ["Mokokchung City", "Chuchuyimlang", "Mangkolemba", "Longsa", "Tuli"],
      },
    ],
  },
  {
    name: "Arunachal Pradesh",
    districts: [
      {
        name: "Itanagar",
        blocks: ["Itanagar City", "Naharlagun", "Doimukh", "Sagalee", "Yupia"],
      },
      {
        name: "Tawang",
        blocks: ["Tawang City", "Jang", "Lumla", "Zemithang", "Thingbu"],
      },
      {
        name: "Pasighat",
        blocks: ["Pasighat City", "Mebo", "Boleng", "Ranaghat", "Yingkiong"],
      },
    ],
  },
  {
    name: "Sikkim",
    districts: [
      {
        name: "Gangtok",
        blocks: ["Gangtok City", "Pakyong", "Rangpo", "Gyalshing", "Namchi"],
      },
      {
        name: "Gyalshing",
        blocks: ["Gyalshing City", "Soreng", "Yuksom", "Dentam", "Rinchenpong"],
      },
      {
        name: "Namchi",
        blocks: ["Namchi City", "Jorethang", "Ravangla", "Temi", "Yangyang"],
      },
    ],
  },
  {
    name: "Chandigarh",
    districts: [
      {
        name: "Chandigarh",
        blocks: ["Chandigarh City", "Sector 1-10", "Sector 11-20", "Sector 21-30", "Sector 31-47"],
      },
    ],
  },
  {
    name: "Delhi",
    districts: [
      {
        name: "New Delhi",
        blocks: ["Connaught Place", "Karol Bagh", "Chandni Chowk", "Daryaganj", "Paharganj"],
      },
      {
        name: "South Delhi",
        blocks: ["Hauz Khas", "Saket", "Defence Colony", "Greater Kailash", "Lajpat Nagar"],
      },
      {
        name: "North Delhi",
        blocks: ["Civil Lines", "Model Town", "GTB Nagar", "Jawahar Nagar", "Wazirpur"],
      },
      {
        name: "East Delhi",
        blocks: ["Preet Vihar", "Laxmi Nagar", "Shahdara", "Pandav Nagar", "Mayur Vihar"],
      },
      {
        name: "West Delhi",
        blocks: ["Rajouri Garden", "Janakpuri", "Dwarka", "Palam", "Tilak Nagar"],
      },
    ],
  },
  {
    name: "Puducherry",
    districts: [
      {
        name: "Puducherry",
        blocks: ["Puducherry City", "Oulgaret", "Villianur", "Bahour", "Ariankuppam"],
      },
      {
        name: "Karaikal",
        blocks: ["Karaikal City", "Nedungadu", "Thirunallar", "Kottucherry", "Neravy"],
      },
    ],
  },
  {
    name: "Dadra and Nagar Haveli",
    districts: [
      {
        name: "Dadra and Nagar Haveli",
        blocks: ["Silvassa", "Dadra", "Naroli", "Amli", "Khanvel"],
      },
    ],
  },
  {
    name: "Daman and Diu",
    districts: [
      {
        name: "Daman",
        blocks: ["Daman City", "Daman Fort", "Vapi", "Bhimpore", "Kachigam"],
      },
      {
        name: "Diu",
        blocks: ["Diu City", "Vanakbara", "Fudam", "Ghoghla", "Bucharwada"],
      },
    ],
  },
  {
    name: "Ladakh",
    districts: [
      {
        name: "Leh",
        blocks: ["Leh City", "Khaltse", "Diskit", "Nyoma", "Durbuk"],
      },
      {
        name: "Kargil",
        blocks: ["Kargil City", "Zanskar", "Dras", "Suru", "Shargole"],
      },
    ],
  },
];
