import {discoveryTranslations} from './discoveryTranslations';
import {literalUi} from './literalUi';
import type {Language} from '../types';
// English source followed by Arabic, Russian, French, Urdu, Afrikaans, Chinese.
export const customerRows = [
["Explore","استكشف","Исследовать","Explorer","دریافت کریں","Verken","探索"],
["Art galleries, cafés, cinema and cultural events.","معارض فنية ومقاهٍ وسينما وفعاليات ثقافية.","Галереи, кафе, кино и культурные мероприятия.","Galeries d’art, cafés, cinéma et événements culturels.","آرٹ گیلریاں، کیفے، سینما اور ثقافتی تقریبات۔","Kunsgalerye, kafees, rolprente en kultuurgeleenthede.","艺术画廊、咖啡馆、影院和文化活动。"],
["Dining and local food concepts.","مطاعم ومفاهيم طعام محلية.","Рестораны и местная кухня.","Restaurants et cuisine locale.","مقامی کھانے اور ریستوران۔","Eetplekke en plaaslike koskonsepte.","餐饮和本地美食。"],
["Live music, theatre and cultural performances.","موسيقى حية ومسرح وعروض ثقافية.","Живая музыка, театр и культурные представления.","Musique live, théâtre et spectacles culturels.","لائیو موسیقی، تھیٹر اور ثقافتی پرفارمنس۔","Lewendige musiek, teater en kulturele vertonings.","现场音乐、戏剧和文化演出。"],
["Shopping, restaurants and entertainment.","التسوق والمطاعم والترفيه.","Магазины, рестораны и развлечения.","Shopping, restaurants et divertissements.","خریداری، ریستوران اور تفریح۔","Inkopies, restaurante en vermaak.","购物、餐饮和娱乐。"],
["Immersive exhibitions and future technology.","معارض غامرة وتقنيات المستقبل.","Иммерсивные выставки и технологии будущего.","Expositions immersives et technologies du futur.","دلچسپ نمائشیں اور مستقبل کی ٹیکنالوجی۔","Meesleurende uitstallings en toekomstige tegnologie.","沉浸式展览和未来科技。"],
["Art, culture and museum exhibitions.","الفن والثقافة ومعارض المتحف.","Искусство, культура и музейные выставки.","Art, culture et expositions de musée.","آرٹ، ثقافت اور عجائب گھر کی نمائشیں۔","Kuns, kultuur en museumuitstallings.","艺术、文化和博物馆展览。"],
["Emirati dining and traditional cuisine.","مطاعم إماراتية ومأكولات تقليدية.","Эмиратская и традиционная кухня.","Cuisine émiratie et traditionnelle.","اماراتی اور روایتی کھانے۔","Emiratiese en tradisionele kookkuns.","阿联酋传统美食。"],
["One idea, one destination: make discovering, planning and booking experiences across the UAE simpler.", "فكرة واحدة ووجهة واحدة: تسهيل اكتشاف التجارب والتخطيط لها وحجزها في الإمارات.", "Одна идея, одна платформа: упростить поиск, планирование и бронирование впечатлений в ОАЭ.", "Une idée, une destination : simplifier la découverte, la planification et la réservation d’expériences aux Émirats.", "ایک خیال، ایک منزل: امارات میں تجربات کی تلاش، منصوبہ بندی اور بکنگ آسان بنانا۔", "Een idee, een bestemming: maak ontdekking, beplanning en bespreking van ervarings in die VAE makliker.", "一个理念，一个平台：让探索、规划和预订阿联酋体验更加简单。"],
["The idea behind Spotera Deals", "الفكرة وراء سبوتيرا ديلز", "Идея Spotera Deals", "L’idée derrière Spotera Deals", "اسپوٹیرا ڈیلز کے پیچھے خیال", "Die idee agter Spotera Deals", "Spotera Deals 背后的理念"],
["Spotera Deals began with a simple question: why should finding a great experience, comparing offers and making a booking take so much time? The idea was to bring everything together in one convenient place.", "بدأت سبوتيرا ديلز بسؤال بسيط: لماذا يستغرق العثور على تجربة رائعة ومقارنة العروض وإجراء الحجز كل هذا الوقت؟ كانت الفكرة جمع كل ذلك في مكان واحد سهل الاستخدام.", "Spotera Deals начался с простого вопроса: почему поиск отличных впечатлений, сравнение предложений и бронирование занимают столько времени? Идея заключалась в том, чтобы объединить всё в одном удобном месте.", "Spotera Deals est né d’une question simple : pourquoi trouver une belle expérience, comparer les offres et réserver prend-il autant de temps ? L’idée était de réunir le tout en un seul endroit pratique.", "اسپوٹیرا ڈیلز ایک سادہ سوال سے شروع ہوا: اچھا تجربہ تلاش کرنے، پیشکشوں کا موازنہ کرنے اور بکنگ میں اتنا وقت کیوں لگتا ہے؟ خیال یہ تھا کہ سب کچھ ایک آسان جگہ پر مل جائے۔", "Spotera Deals het met ’n eenvoudige vraag begin: waarom neem dit so lank om ’n wonderlike ervaring te vind, aanbiedings te vergelyk en te bespreek? Die idee was om alles op een gerieflike plek saam te bring.", "Spotera Deals 源于一个简单的问题：为什么寻找精彩体验、比较优惠和完成预订需要花费这么多时间？我们的理念是将这些功能集中在一个便捷平台。"],
["The vision is to connect people with dining, attractions, entertainment, shopping and unforgettable experiences. Discover places, compare offers, plan around your budget and book confirmed experiences when available.", "الرؤية هي ربط الناس بالمطاعم والمعالم والترفيه والتسوق والتجارب التي لا تُنسى. اكتشف الأماكن وقارن العروض وخطط حسب ميزانيتك واحجز التجارب المؤكدة عند توفرها.", "Наша цель — открыть людям рестораны, достопримечательности, развлечения, покупки и незабываемые впечатления. Открывайте места, сравнивайте предложения, планируйте бюджет и бронируйте подтверждённые впечатления при наличии.", "Notre vision est de rapprocher chacun de la restauration, des attractions, des loisirs, du shopping et des expériences inoubliables. Découvrez des lieux, comparez les offres, respectez votre budget et réservez les expériences confirmées lorsqu’elles sont disponibles.", "مقصد لوگوں کو کھانے، پرکشش مقامات، تفریح، خریداری اور یادگار تجربات سے جوڑنا ہے۔ مقامات تلاش کریں، پیشکشوں کا موازنہ کریں، بجٹ کے مطابق منصوبہ بنائیں اور دستیاب ہونے پر تصدیق شدہ تجربات بک کریں۔", "Die visie is om mense met eetplekke, besienswaardighede, vermaak, inkopies en onvergeetlike ervarings te verbind. Ontdek plekke, vergelyk aanbiedings, beplan volgens jou begroting en bespreek bevestigde ervarings wanneer beskikbaar.", "我们的愿景是连接美食、景点、娱乐、购物和难忘体验。探索地点、比较优惠、按预算规划，并在可用时预订已确认的体验。"],
["Built with a belief that good experiences should be easier to find and enjoy, Spotera Deals is about spending less time searching and more time making memories.", "انطلاقًا من الإيمان بأن العثور على التجارب الجميلة والاستمتاع بها يجب أن يكون أسهل، تهدف سبوتيرا ديلز إلى تقليل وقت البحث وزيادة وقت صنع الذكريات.", "Spotera Deals основан на убеждении, что хорошие впечатления должны быть доступнее: меньше времени на поиски, больше — на незабываемые моменты.", "Convaincu que les belles expériences doivent être plus faciles à trouver et à apprécier, Spotera Deals vous aide à passer moins de temps à chercher et plus de temps à créer des souvenirs.", "اس یقین کے ساتھ بنایا گیا کہ اچھے تجربات تلاش کرنا اور ان سے لطف اٹھانا آسان ہونا چاہیے، اسپوٹیرا ڈیلز کا مقصد تلاش میں کم اور یادیں بنانے میں زیادہ وقت صرف کرنا ہے۔", "Spotera Deals glo dat wonderlike ervarings makliker gevind en geniet moet word: minder tyd om te soek, meer tyd om herinneringe te skep.", "Spotera Deals 相信精彩体验应该更容易发现和享受，让人少花时间搜索，多花时间创造美好回忆。"],
["No offers with confirmed map locations match these filters.", "لا توجد عروض بمواقع مؤكدة على الخريطة تطابق هذه الفلاتر.", "Нет предложений с подтверждённым местоположением по этим фильтрам.", "Aucune offre avec un emplacement confirmé ne correspond à ces filtres.", "ان فلٹرز کے مطابق تصدیق شدہ نقشہ مقامات والی کوئی پیشکش نہیں ہے۔", "Geen aanbiedings met bevestigde kaartliggings pas by hierdie filters nie.", "没有符合筛选条件且位置已确认的优惠。"],
["Map tiles are temporarily unavailable. You can still browse offers in the list.", "الخريطة غير متاحة مؤقتًا. لا يزال بإمكانك تصفح العروض في القائمة.", "Карта временно недоступна. Вы можете просмотреть предложения в списке.", "La carte est temporairement indisponible. Vous pouvez toujours consulter les offres dans la liste.", "نقشہ عارضی طور پر دستیاب نہیں ہے۔ فہرست میں پیشکشیں دیکھ سکتے ہیں۔", "Kaartteëls is tydelik onbeskikbaar. Jy kan steeds aanbiedings in die lys blaai.", "地图暂时不可用，您仍可在列表中浏览优惠。"],
["More experiences. More savings. More memories.","تجارب أكثر. توفير أكبر. ذكريات أجمل.","Больше впечатлений. Больше экономии. Больше воспоминаний.","Plus d’expériences. Plus d’économies. Plus de souvenirs.","مزید تجربات۔ مزید بچت۔ مزید یادیں۔","Meer ervarings. Meer besparings. Meer herinneringe.","更多体验，更多优惠，更多回忆。"],
["Spotera Deals makes it easier to explore the UAE, from everyday dining and shopping to entertainment, adventures and special celebrations. Discover new places, compare offers and make plans that suit your interests and budget.","تسهّل Spotera Deals استكشاف الإمارات، من المطاعم والتسوق إلى الترفيه والمغامرات والاحتفالات. اكتشف أماكن جديدة وقارن العروض وخطط بما يناسب اهتماماتك وميزانيتك.","Spotera Deals помогает исследовать ОАЭ: от ресторанов и покупок до развлечений, приключений и праздников. Открывайте новые места, сравнивайте предложения и планируйте с учётом интересов и бюджета.","Spotera Deals facilite la découverte des Émirats, des restaurants et du shopping aux loisirs, aventures et célébrations. Découvrez de nouveaux lieux, comparez les offres et planifiez selon vos envies et votre budget.","Spotera Deals متحدہ عرب امارات کو دریافت کرنا آسان بناتا ہے، کھانے اور خریداری سے لے کر تفریح، مہمات اور تقریبات تک۔ نئی جگہیں دیکھیں، پیشکشوں کا موازنہ کریں اور اپنی دلچسپی اور بجٹ کے مطابق منصوبہ بنائیں۔","Spotera Deals maak dit makliker om die VAE te verken, van eetplekke en inkopies tot vermaak, avonture en vieringe. Ontdek nuwe plekke, vergelyk aanbiedinge en beplan volgens jou belangstellings en begroting.","Spotera Deals 让探索阿联酋更简单，从日常餐饮和购物到娱乐、探险和庆祝活动。发现新去处，比较优惠，按兴趣和预算规划行程。"],
["Our vision is to bring people closer to the experiences they love, with clear offer details, thoughtful discovery and a simpler way to plan every outing.","رؤيتنا هي تقريب الناس من التجارب التي يحبونها، من خلال تفاصيل عروض واضحة وطرق اكتشاف وتخطيط أسهل لكل نزهة.","Мы стремимся приблизить людей к любимым впечатлениям с помощью понятных условий, удобного поиска и простого планирования.","Notre ambition est de rapprocher chacun des expériences qui lui plaisent, avec des offres claires, une découverte intuitive et une planification simplifiée.","ہمارا مقصد واضح پیشکشوں، آسان تلاش اور سادہ منصوبہ بندی کے ذریعے لوگوں کو ان کے پسندیدہ تجربات کے قریب لانا ہے۔","Ons visie is om mense nader aan hul geliefde ervarings te bring, met duidelike aanbiedings, maklike ontdekking en eenvoudiger beplanning.","我们的愿景是通过清晰的优惠详情、便捷的探索和简单的行程规划，让人们更接近自己喜爱的体验。"],
["Birthday & celebrations","أعياد الميلاد والاحتفالات","Дни рождения и праздники","Anniversaires et fêtes","سالگرہ اور تقریبات","Verjaarsdae en vieringe","生日与庆祝"],
["Discover birthday outings for adults, friends and families.","اكتشف رحلات أعياد الميلاد للكبار والأصدقاء والعائلات.","Откройте развлечения на день рождения для взрослых, друзей и семей.","Découvrez des sorties d’anniversaire pour adultes, amis et familles.","بڑوں، دوستوں اور خاندانوں کے لیے سالگرہ کی سیر دریافت کریں۔","Ontdek verjaarsdaguitstappies vir volwassenes, vriende en gesinne.","探索适合成人、朋友和家庭的生日活动。"],
["Dubai cafés","مقاهي دبي","Кафе Дубая","Cafés de Dubaï","دبئی کے کیفے","Dubai-kafees","迪拜咖啡馆"],
["Discover local dining and cafés.","اكتشف المطاعم والمقاهي المحلية.","Откройте местные рестораны и кафе.","Découvrez les restaurants et cafés locaux.","مقامی کھانے اور کیفے دریافت کریں۔","Ontdek plaaslike eetplekke en kafees.","探索当地餐饮与咖啡馆。"],
["Photo taken in Dubai","صورة ملتقطة في دبي","Фото сделано в Дубае","Photo prise à Dubaï","دبئی میں لی گئی تصویر","Foto in Dubai geneem","拍摄于迪拜"],
["Venue offer · archival Ski Dubai photo","عرض المكان · صورة أرشيفية لسكي دبي","Предложение заведения · архивное фото Ski Dubai","Offre du lieu · photo d’archive Ski Dubai","مقام کی آفر · اسکی دبئی کی آرکائیو تصویر","Plek-aanbod · argieffoto van Ski Dubai","场地优惠 · 迪拜滑雪场历史照片"],
["Birthday celebrations and snow activities for adults and children. Check official birthday pass eligibility.","احتفالات أعياد الميلاد وأنشطة الثلج للكبار والأطفال. تحقق من شروط تذكرة عيد الميلاد الرسمية.","Дни рождения и снежные развлечения для взрослых и детей. Проверьте условия официального билета.","Anniversaires et activités sur neige pour adultes et enfants. Vérifiez les conditions du pass anniversaire officiel.","بڑوں اور بچوں کے لیے سالگرہ اور برف کی سرگرمیاں۔ سرکاری پاس کی اہلیت دیکھیں۔","Verjaarsdae en sneeu-aktiwiteite vir volwassenes en kinders. Kontroleer die amptelike pasvereistes.","成人和儿童的生日庆祝及雪地活动。请查看官方生日通行证资格。"],
["Group celebrations, birthday outings, games and dining for adults and families.","احتفالات جماعية وأعياد ميلاد وألعاب وطعام للكبار والعائلات.","Групповые праздники, дни рождения, игры и питание для взрослых и семей.","Fêtes de groupe, sorties d’anniversaire, jeux et repas pour adultes et familles.","بڑوں اور خاندانوں کے لیے گروپ تقریبات، سالگرہ، کھیل اور کھانا۔","Groepvieringe, verjaarsdaguitstappies, speletjies en etes vir volwassenes en gesinne.","成人和家庭的团体庆祝、生日出游、游戏与餐饮。"],
["Birthday celebrations with bowling, cricket, darts, pool and group dining.","احتفالات أعياد الميلاد مع البولينغ والكريكيت والسهام والبلياردو والطعام الجماعي.","Дни рождения с боулингом, крикетом, дартсом, бильярдом и групповым питанием.","Anniversaires avec bowling, cricket, fléchettes, billard et repas de groupe.","بولنگ، کرکٹ، ڈارٹس، پول اور گروپ کھانے کے ساتھ سالگرہ۔","Verjaarsdae met rolbal, krieket, veerpyltjies, pool en groepetes.","生日庆祝包括保龄球、板球、飞镖、台球和团体餐饮。"],
["Bowling, arcade, dining and birthday celebrations. Check venue age and entry rules.","بولينغ وألعاب أركيد وطعام وأعياد ميلاد. تحقق من قواعد العمر والدخول.","Боулинг, игровые автоматы, питание и дни рождения. Проверьте возрастные ограничения и правила входа.","Bowling, arcade, restauration et anniversaires. Vérifiez les règles d’âge et d’accès.","بولنگ، آرکیڈ، کھانا اور سالگرہ۔ عمر اور داخلے کے قواعد دیکھیں۔","Rolbal, arkade, etes en verjaarsdae. Kontroleer ouderdoms- en toegangsreëls.","保龄球、街机、餐饮和生日庆祝。请查看年龄及入场规定。"],
["Soft play, toddler play, birthday parties and interactive activities.","ألعاب لينة وألعاب للصغار وحفلات أعياد الميلاد وأنشطة تفاعلية.","Мягкие игровые зоны, игры для малышей, дни рождения и интерактивные занятия.","Jeux souples, espace tout-petits, anniversaires et activités interactives.","نرم کھیل، چھوٹے بچوں کے کھیل، سالگرہ اور انٹرایکٹو سرگرمیاں۔","Sagte speel, kleuterspel, verjaarsdae en interaktiewe aktiwiteite.","软体游乐、幼儿游乐、生日派对和互动活动。"],
["Indoor play, birthday celebrations, workshops and family restaurant.","ألعاب داخلية واحتفالات أعياد الميلاد وورش عمل ومطعم عائلي.","Игры в помещении, дни рождения, мастер-классы и семейный ресторан.","Jeux en intérieur, anniversaires, ateliers et restaurant familial.","اندرونی کھیل، سالگرہ، ورکشاپس اور فیملی ریسٹورنٹ۔","Binnenshuise speel, verjaarsdae, werkswinkels en gesinsrestaurant.","室内游乐、生日庆祝、工作坊和家庭餐厅。"],
["Indoor play and birthday celebrations.","ألعاب داخلية واحتفالات أعياد الميلاد.","Игры в помещении и дни рождения.","Jeux en intérieur et anniversaires.","اندرونی کھیل اور سالگرہ کی تقریبات۔","Binnenshuise speel en verjaarsdagvieringe.","室内游乐和生日庆祝。"],
["Eligible birthday guests can claim a complimentary Snow Fun ticket. Check the venue conditions.","يمكن لأصحاب أعياد الميلاد المؤهلين الحصول على تذكرة Snow Fun مجانية. تحقق من الشروط.","Именинники, соответствующие условиям, могут получить бесплатный билет Snow Fun. Проверьте условия.","Les personnes éligibles peuvent obtenir un billet Snow Fun gratuit pour leur anniversaire. Vérifiez les conditions.","اہل سالگرہ مہمان مفت Snow Fun ٹکٹ حاصل کر سکتے ہیں۔ شرائط دیکھیں۔","Kwalifiserende verjaarsdaggaste kan 'n gratis Snow Fun-kaartjie kry. Kontroleer die voorwaardes.","符合条件的生日宾客可领取免费的 Snow Fun 门票。请查看场地条款。"],
["Guys’ Night and Ladies’ Night packages include a restaurant discount. Check eligibility and times.","تشمل باقات ليالي الرجال والسيدات خصماً في المطعم. تحقق من الأهلية والمواعيد.","Пакеты Guys’ Night и Ladies’ Night включают скидку в ресторане. Проверьте условия и время.","Les forfaits Guys’ Night et Ladies’ Night incluent une réduction au restaurant. Vérifiez les conditions et horaires.","Guys’ Night اور Ladies’ Night پیکیجز میں ریسٹورنٹ رعایت ہے۔ اہلیت اور وقت دیکھیں۔","Guys’ Night- en Ladies’ Night-pakkette sluit restaurantafslag in. Kontroleer vereistes en tye.","男士之夜和女士之夜套餐包含餐厅折扣。请查看资格及时间。"],
["Price range (AED)","نطاق السعر (درهم)","Диапазон цен (AED)","Fourchette de prix (AED)","قیمت کی حد (درہم)","Prysreeks (AED)","价格范围（AED）"],
["Minimum price","الحد الأدنى للسعر","Минимальная цена","Prix minimum","کم از کم قیمت","Minimumprys","最低价"],
["Maximum price","الحد الأقصى للسعر","Максимальная цена","Prix maximum","زیادہ سے زیادہ قیمت","Maksimumprys","最高价"],
["Maximum price must be at least the minimum.","يجب ألا يقل الحد الأقصى عن الحد الأدنى.","Максимальная цена не может быть меньше минимальной.","Le prix maximum doit être supérieur ou égal au minimum.","زیادہ سے زیادہ قیمت کم سے کم سے کم نہیں ہونی چاہیے۔","Maksimumprys moet minstens die minimum wees.","最高价不得低于最低价。"],
["Prices are per guest or per package as indicated on each offer.","الأسعار للفرد أو للباقة كما هو موضح في كل عرض.","Цены за гостя или за пакет, как указано в предложении.","Prix par personne ou par forfait selon l’offre.","قیمت فی مہمان یا فی پیکیج ہے جیسا کہ ہر آفر میں درج ہے۔","Pryse is per gas of per pakket soos aangedui.","每项优惠标明按人或按套餐计价。"],
["Free birthday pass","تذكرة عيد ميلاد مجانية","Бесплатный билет на день рождения","Pass anniversaire gratuit","مفت سالگرہ پاس","Gratis verjaarsdagpas","免费生日通行证"],
["20% dining discount","خصم 20٪ على الطعام","Скидка 20% на питание","20 % de réduction sur la restauration","کھانے پر 20٪ رعایت","20% eetafslag","餐饮八折"],
["Venue offer · illustrative photo","عرض المكان · صورة توضيحية","Предложение заведения · иллюстрация","Offre du lieu · photo illustrative","مقام کی آفر · مثالی تصویر","Plek-aanbod · illustratiewe foto","场地方优惠 · 示意照片"],
["Official venue offer","العرض الرسمي للمكان","Официальное предложение заведения","Offre officielle du lieu","مقام کی سرکاری آفر","Amptelike aanbod","场地方官方优惠"],
["How to redeem your Spotera pass","كيف تستخدم تذكرتك من سبوتيرا","Как использовать пропуск Spotera","Comment utiliser votre pass Spotera","Spotera پاس استعمال کرنے کا طریقہ","Hoe om jou Spotera-pas te gebruik","如何兑换 Spotera 通行证"],
["Good to know before you visit","معلومات قبل الزيارة","Что нужно знать перед посещением","À savoir avant votre visite","دورے سے پہلے جاننے کی باتیں","Goed om te weet voor jou besoek","到访前须知"],
["Founder, Spotera Deals","مؤسس سبوتيرا ديلز","Основатель Spotera Deals","Fondateur de Spotera Deals","Spotera Deals کے بانی","Stigter, Spotera Deals","Spotera Deals 创始人"],
["Discover cafés and dining experiences.","اكتشف المقاهي وتجارب الطعام.","Откройте для себя кафе и рестораны.","Découvrez des cafés et des expériences culinaires.","کیفے اور کھانے کے تجربات دریافت کریں۔","Ontdek kafees en eetervarings.","探索咖啡馆和美食体验。"],
["Discover new places across the UAE.","اكتشف أماكن جديدة في الإمارات.","Откройте новые места в ОАЭ.","Découvrez de nouveaux lieux aux Émirats.","متحدہ عرب امارات میں نئی جگہیں دریافت کریں۔","Ontdek nuwe plekke regoor die VAE.","探索阿联酋的新去处。"],
["Find fun indoor experiences.","اكتشف تجارب داخلية ممتعة.","Найдите увлекательные занятия в помещении.","Trouvez des activités ludiques en intérieur.","اندرونی تفریحی سرگرمیاں تلاش کریں۔","Vind prettige binnenshuise ervarings.","寻找有趣的室内体验。"],
["Find your next day out.","خطط لنزهتك القادمة.","Найдите идею для следующей прогулки.","Trouvez votre prochaine sortie.","اپنی اگلی سیر تلاش کریں۔","Vind jou volgende uitstappie.","寻找下一次出游灵感。"],
["Featured experiences","تجارب مختارة","Избранные впечатления","Expériences à la une","نمایاں تجربات","Uitgesoekte ervarings","精选体验"],
["Illustrative footage","فيديو توضيحي","Иллюстративное видео","Vidéo illustrative","مثالی ویڈیو","Illustratiewe beeldmateriaal","示意视频"],
["Illustrative photo","صورة توضيحية","Иллюстративное фото","Photo illustrative","مثالی تصویر","Illustratiewe foto","示意照片"],
["Promotion","عرض ترويجي","Промоакция","Promotion","پروموشن","Promosie","推广"],
["Previous slide","الشريحة السابقة","Предыдущий слайд","Diapositive précédente","پچھلی سلائیڈ","Vorige skyfie","上一张"],
["Next slide","الشريحة التالية","Следующий слайд","Diapositive suivante","اگلی سلائیڈ","Volgende skyfie","下一张"],
["Go to slide","انتقل إلى الشريحة","Перейти к слайду","Aller à la diapositive","سلائیڈ پر جائیں","Gaan na skyfie","转到幻灯片"],
["Play slideshow","تشغيل العرض","Воспроизвести слайд-шоу","Lire le diaporama","سلائیڈ شو چلائیں","Speel skyfievertoning","播放幻灯片"],
["Pause slideshow","إيقاف العرض مؤقتاً","Приостановить слайд-шоу","Mettre le diaporama en pause","سلائیڈ شو روکیں","Onderbreek skyfievertoning","暂停幻灯片"],
["Area name (optional)","اسم المنطقة (اختياري)","Название района (необязательно)","Nom du quartier (facultatif)","علاقے کا نام (اختیاری)","Areanaam (opsioneel)","区域名称（选填）"],
["Choose your nearby area","اختر منطقتك القريبة","Выберите район","Choisissez votre quartier","اپنا قریبی علاقہ منتخب کریں","Kies jou nabygeleë area","选择附近区域"],
["Discover experiences closer to you.","اكتشف تجارب أقرب إليك.","Находите места рядом с вами.","Découvrez des expériences près de chez vous.","اپنے قریب سرگرمیاں دریافت کریں۔","Ontdek ervarings nader aan jou.","探索离您更近的体验。"],
["Use current location","استخدم الموقع الحالي","Использовать текущее местоположение","Utiliser ma position actuelle","موجودہ مقام استعمال کریں","Gebruik huidige ligging","使用当前位置"],
["Locating…","جارٍ تحديد الموقع…","Определение местоположения…","Localisation…","مقام تلاش ہو رہا ہے…","Bepaal ligging…","正在定位…"],
["Search area","ابحث عن منطقة","Поиск района","Rechercher un quartier","علاقہ تلاش کریں","Soek area","搜索区域"],
["Choose on map","اختر على الخريطة","Выбрать на карте","Choisir sur la carte","نقشے پر منتخب کریں","Kies op kaart","在地图上选择"],
["Tap the map to select an approximate area.","اضغط على الخريطة لاختيار منطقة تقريبية.","Нажмите на карту, чтобы выбрать приблизительный район.","Touchez la carte pour choisir une zone approximative.","تقریبی علاقہ منتخب کرنے کے لیے نقشہ دبائیں۔","Tik die kaart om 'n benaderde area te kies.","点击地图选择大致区域。"],
["Current area","المنطقة الحالية","Текущий район","Zone actuelle","موجودہ علاقہ","Huidige area","当前区域"],
["Selected area","المنطقة المحددة","Выбранный район","Zone choisie","منتخب علاقہ","Gekose area","所选区域"],
["Only an approximate area is saved on this device. You can change or remove it anytime.","يُحفظ الموقع التقريبي فقط على هذا الجهاز. يمكنك تغييره أو حذفه في أي وقت.","На этом устройстве сохраняется только приблизительный район. Его можно изменить или удалить.","Seule une zone approximative est enregistrée sur cet appareil. Vous pouvez la modifier ou la supprimer.","صرف تقریبی علاقہ اس ڈیوائس پر محفوظ ہوتا ہے۔ آپ اسے کسی وقت بھی تبدیل یا حذف کر سکتے ہیں۔","Net 'n benaderde area word op dié toestel gestoor. Jy kan dit enige tyd verander of verwyder.","仅在此设备保存大致区域，您可随时修改或删除。"],
["Confirm location","تأكيد الموقع","Подтвердить местоположение","Confirmer la position","مقام کی تصدیق کریں","Bevestig ligging","确认位置"],
["Clear nearby area","إزالة المنطقة القريبة","Удалить район","Effacer le quartier","قریبی علاقہ ہٹائیں","Verwyder nabygeleë area","清除附近区域"],
["How your wallet works","كيف تعمل محفظتك","Как работает кошелёк","Comment fonctionne votre portefeuille","آپ کا والٹ کیسے کام کرتا ہے","Hoe jou beursie werk","钱包使用说明"],
["Receive credit","استلم الرصيد","Получите кредит","Recevez un avoir","کریڈٹ حاصل کریں","Ontvang krediet","获得余额"],
["Eligible cancellations may add booking credit as points.","قد تضيف الإلغاءات المؤهلة رصيد حجز على هيئة نقاط.","При допустимой отмене может начисляться кредит в баллах.","Les annulations éligibles peuvent donner droit à un avoir en points.","اہل منسوخی سے بکنگ کریڈٹ پوائنٹس میں مل سکتا ہے۔","Geldige kansellasies kan besprekingskrediet as punte byvoeg.","符合条件的取消可获得积分形式的预订余额。"],
["Track activity","تابع النشاط","Отслеживайте операции","Suivez les opérations","سرگرمی دیکھیں","Volg aktiwiteit","查看记录"],
["See credits and deductions in your wallet history.","اطلع على الرصيد المضاف والخصومات في سجل محفظتك.","Смотрите начисления и списания в истории кошелька.","Consultez les crédits et débits dans votre historique.","والٹ کی تاریخ میں کریڈٹ اور کٹوتیاں دیکھیں۔","Sien krediete en aftrekkings in jou beursiegeskiedenis.","在钱包记录中查看入账和扣款。"],
["Use your credit","استخدم رصيدك","Используйте кредит","Utilisez votre avoir","کریڈٹ استعمال کریں","Gebruik jou krediet","使用余额"],
["Use available credit for eligible bookings when checkout is active.","استخدم الرصيد المتاح للحجوزات المؤهلة عند تفعيل الدفع.","Используйте кредит для подходящих бронирований после запуска оплаты.","Utilisez votre avoir pour les réservations éligibles lorsque le paiement est actif.","ادائیگی فعال ہونے پر اہل بکنگ کے لیے دستیاب کریڈٹ استعمال کریں۔","Gebruik beskikbare krediet vir geldige besprekings wanneer betaling aktief is.","结账启用后，可将余额用于符合条件的预订。"],
["All activity","كل النشاط","Все операции","Toutes les opérations","تمام سرگرمی","Alle aktiwiteit","全部记录"],
["Credits","الرصيد المضاف","Начисления","Crédits","کریڈٹ","Krediete","入账"],
["Used","المستخدم","Списания","Utilisés","استعمال شدہ","Gebruik","已使用"],
["Cancellation credit","رصيد الإلغاء","Кредит за отмену","Avoir d’annulation","منسوخی کریڈٹ","Kansellasiekrediet","取消入账"],
["Booking payment","دفع الحجز","Оплата бронирования","Paiement de réservation","بکنگ ادائیگی","Besprekingsbetaling","预订扣款"],
["Points adjustment","تعديل النقاط","Корректировка баллов","Ajustement de points","پوائنٹس میں تبدیلی","Punte-aanpassing","积分调整"],
["No activity in this category.","لا يوجد نشاط في هذه الفئة.","В этой категории нет операций.","Aucune opération dans cette catégorie.","اس زمرے میں کوئی سرگرمی نہیں۔","Geen aktiwiteit in dié kategorie nie.","此类别暂无记录。"],
["Loading wallet…","جارٍ تحميل المحفظة…","Загрузка кошелька…","Chargement du portefeuille…","والٹ لوڈ ہو رہا ہے…","Laai beursie…","正在加载钱包…"],
["Wallet temporarily unavailable","المحفظة غير متاحة مؤقتاً","Кошелёк временно недоступен","Portefeuille temporairement indisponible","والٹ عارضی طور پر دستیاب نہیں","Beursie tydelik onbeskikbaar","钱包暂不可用"],
["Venue rewards","مكافآت الأماكن","Награды заведений","Récompenses des établissements","مقامات کے انعامات","Plekbelonings","商家奖励"],
["Venue rewards are not active yet.","مكافآت الأماكن غير مفعّلة بعد.","Награды заведений пока не активированы.","Les récompenses des établissements ne sont pas encore actives.","مقامات کے انعامات ابھی فعال نہیں۔","Plekbelonings is nog nie aktief nie.","商家奖励尚未启用。"],
["Map unavailable. Choose an area instead.","الخريطة غير متاحة. اختر منطقة بدلاً من ذلك.","Карта недоступна. Выберите район.","Carte indisponible. Choisissez un quartier.","نقشہ دستیاب نہیں۔ علاقہ منتخب کریں۔","Kaart onbeskikbaar. Kies eerder 'n area.","地图不可用，请选择区域。"],
["Sign in to view your wallet.","سجّل الدخول لعرض محفظتك.","Войдите, чтобы посмотреть кошелёк.","Connectez-vous pour consulter votre portefeuille.","اپنا والٹ دیکھنے کے لیے سائن ان کریں۔","Meld aan om jou beursie te sien.","登录后查看您的钱包。"],
["Preview","معاينة","Предпросмотр","Aperçu","پیش منظر","Voorskou","预览"],
["Authentication","تسجيل الدخول وإنشاء الحساب","Вход и регистрация","Connexion et inscription","لاگ ان اور رجسٹریشن","Aanmelding en registrasie","登录与注册"],
["By continuing, you agree to our","بالمتابعة، فإنك توافق على","Продолжая, вы принимаете","En continuant, vous acceptez nos","جاری رکھنے سے آپ ہماری","Deur voort te gaan, stem jy in tot ons","继续即表示您同意我们的"],
["and","و","и","et","اور","en","与"],

["Offers without a verified map location", "عروض بدون موقع مؤكد على الخريطة", "Предложения без подтверждённого места на карте", "Offres sans emplacement vérifié", "نقشے پر غیر مصدقہ مقام والی آفرز", "Aanbiedinge sonder bevestigde kaartligging", "尚无已核实地图位置的优惠"],
["UAE expansion", "التوسع في الإمارات", "Расширение в ОАЭ", "Expansion aux Émirats", "متحدہ عرب امارات میں توسیع", "VAE-uitbreiding", "阿联酋业务扩展"],
["Currently previewing Dubai and Abu Dhabi. Sharjah, Ajman, Ras Al Khaimah, Fujairah and Umm Al Quwain are planned; confirmed offers will be added as venues join.", "نعرض حالياً دبي وأبوظبي. نخطط للتوسع إلى الشارقة وعجمان ورأس الخيمة والفجيرة وأم القيوين؛ وستضاف العروض المؤكدة عند انضمام الأماكن.", "Сейчас доступны предварительные предложения в Дубае и Абу-Даби. Планируется расширение в Шарджу, Аджман, Рас-эль-Хайму, Фуджейру и Умм-эль-Кайвайн; подтверждённые предложения будут добавляться по мере подключения заведений.", "Aperçu actuel à Dubaï et Abou Dabi. Charjah, Ajman, Ras al-Khaïmah, Fujaïrah et Oumm al-Qaïwaïn sont prévus ; les offres confirmées seront ajoutées à mesure que les établissements rejoindront la plateforme.", "فی الحال دبئی اور ابوظہبی کے پیش نظارے دستیاب ہیں۔ شارجہ، عجمان، راس الخیمہ، فجیرہ اور ام القیوین منصوبے میں ہیں؛ مقامات شامل ہونے پر تصدیق شدہ آفرز شامل ہوں گی۔", "Tans is voorbeelde vir Dubai en Abu Dhabi beskikbaar. Sharjah, Ajman, Ras Al Khaimah, Fujairah en Umm Al Quwain word beplan; bevestigde aanbiedinge volg wanneer plekke aansluit.", "目前提供迪拜和阿布扎比的优惠预览。计划扩展至沙迦、阿治曼、哈伊马角、富查伊拉和乌姆盖万；商家加入后将添加已确认优惠。"],
["Last updated: 29 December 2026. SpoteraDeals is currently a pre-launch discovery and offer preview service.", "آخر تحديث: 29 ديسمبر 2026. سبوتيرا ديلز حالياً خدمة لاكتشاف الأماكن ومعاينة العروض قبل الإطلاق.", "Обновлено 29 декабря 2026 г. SpoteraDeals пока работает в режиме предварительного просмотра мест и предложений.", "Dernière mise à jour : 29 décembre 2026. SpoteraDeals est actuellement un service de découverte et d’aperçu d’offres avant lancement.", "آخری تازہ کاری: 29 دسمبر 2026۔ SpoteraDeals فی الحال لانچ سے پہلے مقامات اور آفرز کا پیش نظارہ فراہم کرتا ہے۔", "Laas bygewerk: 29 Desember 2026. SpoteraDeals is tans 'n voorbekendstellingsdiens vir plekke en aanbiedinge.", "最后更新：2026年12月29日。SpoteraDeals 目前处于正式上线前的地点探索和优惠预览阶段。"],
["This Privacy Policy outlines how we handle user data.", "توضح سياسة الخصوصية هذه كيفية تعاملنا مع بيانات المستخدمين.", "В этой политике конфиденциальности описано, как мы обрабатываем данные пользователей.", "Cette politique de confidentialité explique comment nous traitons les données des utilisateurs.", "یہ رازداری پالیسی صارف کے ڈیٹا کے استعمال کی وضاحت کرتی ہے۔", "Hierdie privaatheidsbeleid verduidelik hoe ons gebruikersdata hanteer.", "本隐私政策说明我们如何处理用户数据。"],
["Privacy questions, access and deletion requests can be submitted through our support form.", "يمكن تقديم أسئلة الخصوصية وطلبات الوصول والحذف عبر نموذج الدعم.", "Вопросы о конфиденциальности и запросы на доступ или удаление можно отправить через форму поддержки.", "Les questions de confidentialité et demandes d’accès ou de suppression peuvent être envoyées via notre formulaire d’assistance.", "رازداری کے سوالات، رسائی اور حذف کرنے کی درخواستیں سپورٹ فارم سے بھیجی جا سکتی ہیں۔", "Privaatheidsvrae en versoeke om toegang of verwydering kan via ons ondersteuningsvorm ingedien word.", "隐私问题、访问及删除请求可通过客服表单提交。"],
["Preview prices are indicative and do not represent an active reservation or confirmed venue partnership. Paid checkout remains disabled until activated.", "أسعار المعاينة تقديرية ولا تعني حجزاً نشطاً أو شراكة مؤكدة مع المكان. يظل الدفع معطلاً حتى تفعيله.", "Предварительные цены ориентировочные и не означают действующего бронирования или подтверждённого партнёрства. Оплата отключена до запуска.", "Les prix affichés en aperçu sont indicatifs et ne constituent ni une réservation active ni un partenariat confirmé. Le paiement reste désactivé jusqu’à son activation.", "پیش نظارہ قیمتیں تخمینی ہیں اور فعال بکنگ یا تصدیق شدہ شراکت نہیں ہیں۔ ادائیگی فعال ہونے تک بند رہے گی۔", "Voorskoupryse is aanduidend en is nie 'n aktiewe bespreking of bevestigde vennootskap nie. Betaalde afhandeling bly gedeaktiveer tot aktivering.", "预览价格仅供参考，不代表有效预订或已确认的商家合作关系。付费结账在启用前保持关闭。"],
["Cancellation and refund points", "الإلغاء ونقاط الاسترداد", "Отмена и баллы возврата", "Annulation et points de remboursement", "منسوخی اور واپسی پوائنٹس", "Kansellasie en terugbetalingspunte", "取消与退款积分"],
["Check the individual offer’s cancellation and expiry terms before booking.", "تحقق من شروط الإلغاء والانتهاء لكل عرض قبل الحجز.", "Перед бронированием проверьте условия отмены и срок действия конкретного предложения.", "Vérifiez les conditions d’annulation et d’expiration de chaque offre avant de réserver.", "بکنگ سے پہلے متعلقہ آفر کی منسوخی اور میعاد کی شرائط دیکھیں۔", "Gaan die individuele aanbod se kansellasie- en vervalvoorwaardes na voordat jy bespreek.", "预订前请查看具体优惠的取消及有效期条款。"],
["Indicative price","سعر تقديري","Ориентировочная цена","Prix indicatif","تخمینی قیمت","Geskatte prys","参考价格"],
["View my outing", "عرض خطتي", "Мой маршрут", "Voir ma sortie", "میرا منصوبہ دیکھیں", "Sien my uitstappie", "查看行程"],
["Add to outing", "أضف إلى خطتي", "В маршрут", "Ajouter à la sortie", "منصوبے میں شامل کریں", "Voeg by uitstappie", "加入行程"],
["My outing", "خطتي", "Мой маршрут", "Ma sortie", "میرا منصوبہ", "My uitstappie", "我的行程"],
["Explore places for my outing", "استكشف أماكن لخطتي", "Выбрать места", "Explorer les lieux", "جگہیں تلاش کریں", "Verken plekke", "探索目的地"],
["Enter your own group estimates. Sharing includes places and links only.", "أدخل تقديراتك للمجموعة. تتم مشاركة الأماكن والروابط فقط.", "Укажите расходы на группу. Отправляются только места и ссылки.", "Estimez le coût pour le groupe. Seuls les lieux et liens sont partagés.", "گروپ کا تخمینہ درج کریں۔ صرف جگہیں اور لنکس شیئر ہوں گے۔", "Skat die groep se koste. Net plekke en skakels word gedeel.", "输入团队预估费用。仅分享地点和链接。"],
["Remove stop", "حذف المكان", "Удалить место", "Retirer le lieu", "جگہ ہٹائیں", "Verwyder plek", "移除地点"],
["Group estimate (AED)", "تقدير المجموعة (درهم)", "На группу (AED)", "Estimation du groupe (AED)", "گروپ کا تخمینہ (درہم)", "Groepskoste (AED)", "团队预估（迪拉姆）"],
["Open map", "افتح الخريطة", "На карте", "Voir la carte", "نقشہ کھولیں", "Maak kaart oop", "查看地图"],
["Estimated subtotal", "المجموع التقديري", "Примерная сумма", "Sous-total estimé", "تخمینی مجموعہ", "Geskatte subtotaal", "预估小计"],
["Missing estimates", "أماكن دون تقدير", "Без оценки стоимости", "Estimations manquantes", "باقی تخمینے", "Ontbrekende ramings", "未估价地点"],
["Over budget", "تجاوز الميزانية", "Сверх бюджета", "Dépassement", "بجٹ سے زائد", "Oor begroting", "超出预算"],
["Share places", "مشاركة الأماكن", "Поделиться местами", "Partager les lieux", "جگہیں شیئر کریں", "Deel plekke", "分享地点"],
["Offer previews", "معاينة العروض", "Обзор предложений", "Aperçu des offres", "پیشکشوں کی جھلک", "Voorskou van aanbiedinge", "优惠预览"],
["Budget per guest", "ميزانية كل شخص", "Бюджет на гостя", "Budget par personne", "فی مہمان بجٹ", "Begroting per gas", "人均预算"],
["Location unavailable. Choose a city instead.", "الموقع غير متاح. اختر مدينة.", "Геолокация недоступна. Выберите город.", "Localisation indisponible. Choisissez une ville.", "مقام دستیاب نہیں۔ شہر منتخب کریں۔", "Ligging nie beskikbaar nie. Kies ’n stad.", "无法定位，请选择城市。"],
["Within 10 km", "ضمن ١٠ كم", "В радиусе 10 км", "Dans un rayon de 10 km", "۱۰ کلومیٹر کے اندر", "Binne 10 km", "10公里内"],
["Check venue status", "تحقق من حالة المكان", "Проверить статус", "Vérifier le statut", "مقام کی حیثیت دیکھیں", "Gaan status na", "查看场地状态"],
["Expired offers", "عروض منتهية", "Истёкшие предложения", "Offres expirées", "ختم شدہ پیشکشیں", "Vervalde aanbiedinge", "已过期优惠"],
["Expires within 7 days", "ينتهي خلال ٧ أيام", "Истекают за 7 дней", "Expire sous 7 jours", "۷ دن میں ختم", "Verval binne 7 dae", "7天内到期"],

 ["Top offers","أفضل العروض","Лучшие предложения","Meilleures offres","بہترین آفرز","Topaanbiedinge","精选优惠"],
 ["Available offers","العروض المتاحة","Доступные предложения","Offres disponibles","دستیاب آفرز","Beskikbare aanbiedinge","可用优惠"],
 ["No current offers. Check back soon.","لا توجد عروض حالياً. تفضل بزيارتنا قريباً.","Сейчас предложений нет. Загляните позже.","Aucune offre actuellement. Revenez bientôt.","ابھی کوئی آفر نہیں۔ جلد دوبارہ دیکھیں۔","Geen huidige aanbiedinge nie. Kyk gou weer.","暂无优惠，请稍后再来。"],
 ["Single Child All-Day Pass","تذكرة طفل واحد ليوم كامل","Билет на весь день для одного ребёнка","Pass journée entière pour un enfant","ایک بچے کا پورے دن کا پاس","Heeldagpas vir een kind","单名儿童全天通票"],
 ["1 Child entry + 50 KidZos","دخول طفل واحد + 50 كيدزوس","Вход для одного ребёнка + 50 KidZos","Entrée pour un enfant + 50 KidZos","ایک بچے کا داخلہ + 50 KidZos","Toegang vir een kind + 50 KidZos","一名儿童入场 + 50 KidZos"],
 ["Full Day","يوم كامل","Весь день","Journée entière","پورا دن","Heeldag","全天"],
 ["All day entry to KidZania Dubai","دخول كيدزانيا دبي طوال اليوم","Вход в KidZania Dubai на весь день","Entrée toute la journée à KidZania Dubai","KidZania Dubai میں پورے دن کا داخلہ","Heeldagtoegang tot KidZania Dubai","KidZania Dubai 全天入场"],
 ["50 KidZos bonus play currency","50 كيدزوس إضافية للعب","50 бонусных игровых KidZos","50 KidZos de monnaie de jeu bonus","50 اضافی KidZos کھیل کی کرنسی","50 bonus KidZos-speelgeld","额外 50 KidZos 游戏货币"],
 ["Access to 80+ roleplay occupations","إمكانية تجربة أكثر من 80 مهنة تفاعلية","Доступ к более чем 80 ролевым профессиям","Accès à plus de 80 métiers à jouer","80 سے زائد پیشوں کی کردار نگاری تک رسائی","Toegang tot meer as 80 rolspelberoepe","体验 80 多种角色扮演职业"],
 ["An interactive mini-city combining play with learning! Over 80 role-play activities for kids where they can become firemen, doctors, chefs, pilots, and radio hosts.","مدينة مصغرة تفاعلية تجمع بين اللعب والتعلم! أكثر من 80 نشاطاً لتقمص الأدوار، حيث يمكن للأطفال أن يصبحوا رجال إطفاء وأطباء وطهاة وطيارين ومذيعين.","Интерактивный мини-город, объединяющий игру и обучение. Более 80 ролевых занятий для детей: пожарные, врачи, повара, пилоты и радиоведущие.","Une mini-ville interactive mêlant jeu et apprentissage. Plus de 80 activités de rôle pour les enfants : pompiers, médecins, chefs, pilotes et animateurs radio.","کھیل اور سیکھنے کو ملانے والا چھوٹا تعاملی شہر۔ بچوں کے لیے 80 سے زیادہ کردار، جیسے فائر فائٹر، ڈاکٹر، شیف، پائلٹ اور ریڈیو میزبان۔","’n Interaktiewe ministad wat speel en leer kombineer. Meer as 80 rolspelaktiwiteite vir kinders, soos brandbestryders, dokters, sjefs, vlieëniers en radioaanbieders.","一座结合游戏与学习的互动迷你城市。儿童可参与 80 多种角色扮演活动，如消防员、医生、厨师、飞行员和电台主持人。"],

  ["Business (optional)","المنشأة (اختياري)","Заведение (необязательно)","Établissement (facultatif)","کاروبار (اختیاری)","Besigheid (opsioneel)","商家（可选）"],
  ["All matching businesses","جميع المنشآت المطابقة","Все подходящие заведения","Tous les établissements correspondants","تمام مماثل کاروبار","Alle passende besighede","所有匹配商家"],
  [
    "Plan within your budget",
    "خطط ضمن ميزانيتك",
    "Планируйте в рамках бюджета",
    "Planifiez selon votre budget",
    "اپنے بجٹ کے مطابق منصوبہ بنائیں",
    "Beplan binne jou begroting",
    "按预算规划"
  ],
  [
    "Request a personalized offer",
    "اطلب عرضاً مخصصاً",
    "Запросить индивидуальное предложение",
    "Demander une offre personnalisée",
    "حسب ضرورت آفر طلب کریں",
    "Versoek ’n persoonlike aanbod",
    "申请个性化优惠"
  ],
  [
    "City",
    "المدينة",
    "Город",
    "Ville",
    "شہر",
    "Stad",
    "城市"
  ],
  [
    "Activity",
    "النشاط",
    "Занятие",
    "Activité",
    "سرگرمی",
    "Aktiwiteit",
    "活动"
  ],
  [
    "Number of guests",
    "عدد الضيوف",
    "Количество гостей",
    "Nombre de participants",
    "مہمانوں کی تعداد",
    "Aantal gaste",
    "人数"
  ],
  [
    "Total budget (AED)",
    "الميزانية الإجمالية (درهم)",
    "Общий бюджет (дирхамы)",
    "Budget total (AED)",
    "کل بجٹ (درہم)",
    "Totale begroting (AED)",
    "总预算（迪拉姆）"
  ],
  [
    "Find matches",
    "ابحث عن خيارات",
    "Найти варианты",
    "Trouver des offres",
    "موزوں آفرز تلاش کریں",
    "Vind passende aanbiedinge",
    "查找匹配优惠"
  ],
  [
    "Searching offers…",
    "جارٍ البحث عن العروض…",
    "Поиск предложений…",
    "Recherche d’offres…",
    "آفرز تلاش کی جا رہی ہیں…",
    "Soek aanbiedinge…",
    "正在查找优惠…"
  ],
  [
    "Your requests",
    "طلباتك",
    "Ваши запросы",
    "Vos demandes",
    "آپ کی درخواستیں",
    "Jou versoeke",
    "您的申请"
  ],
  [
    "Date",
    "التاريخ",
    "Дата",
    "Date",
    "تاریخ",
    "Datum",
    "日期"
  ],
  [
    "Details",
    "التفاصيل",
    "Подробности",
    "Détails",
    "تفصیلات",
    "Besonderhede",
    "详情"
  ],
  [
    "Post request",
    "أرسل الطلب",
    "Отправить запрос",
    "Envoyer la demande",
    "درخواست بھیجیں",
    "Stuur versoek",
    "提交申请"
  ],
  [
    "Refresh",
    "تحديث",
    "Обновить",
    "Actualiser",
    "تازہ کریں",
    "Verfris",
    "刷新"
  ],
  [
    "Select offer",
    "اختر العرض",
    "Выбрать предложение",
    "Choisir l’offre",
    "آفر منتخب کریں",
    "Kies aanbod",
    "选择优惠"
  ],
  [
    "Cancel request",
    "إلغاء الطلب",
    "Отменить запрос",
    "Annuler la demande",
    "درخواست منسوخ کریں",
    "Kanselleer versoek",
    "取消申请"
  ],
  [
    "Venue requests",
    "طلبات العملاء",
    "Запросы клиентов",
    "Demandes des clients",
    "صارفین کی درخواستیں",
    "Kliënteversoeke",
    "客户申请"
  ],
  [
    "Send quote",
    "أرسل عرض السعر",
    "Отправить предложение",
    "Envoyer le devis",
    "قیمت کی پیشکش بھیجیں",
    "Stuur kwotasie",
    "发送报价"
  ],
  [
    "Play & attractions",
    "اللعب والمعالم الترفيهية",
    "Игры и достопримечательности",
    "Jeux et attractions",
    "کھیل اور تفریحی مقامات",
    "Speel en besienswaardighede",
    "游乐与景点"
  ],
  [
    "Dining & cafés",
    "المطاعم والمقاهي",
    "Рестораны и кафе",
    "Restaurants et cafés",
    "ریستوران اور کیفے",
    "Restaurante en kafees",
    "餐饮与咖啡馆"
  ],
  [
    "Birthday party",
    "حفلة عيد ميلاد",
    "День рождения",
    "Fête d’anniversaire",
    "سالگرہ کی تقریب",
    "Verjaardagpartytjie",
    "生日派对"
  ],
  [
    "Travel & staycation",
    "السفر والإقامة",
    "Поездки и отдых в отеле",
    "Voyages et séjours",
    "سفر اور مقامی قیام",
    "Reis en plaaslike verblyf",
    "旅行与度假"
  ],
  [
    "Any family activity",
    "أي نشاط عائلي",
    "Любое семейное занятие",
    "Toute activité familiale",
    "کوئی بھی خاندانی سرگرمی",
    "Enige gesinsaktiwiteit",
    "任意家庭活动"
  ],
  [
    "Dubai",
    "دبي",
    "Дубай",
    "Dubaï",
    "دبئی",
    "Doebai",
    "迪拜"
  ],
  [
    "Abu Dhabi",
    "أبوظبي",
    "Абу-Даби",
    "Abou Dhabi",
    "ابوظہبی",
    "Abu Dhabi",
    "阿布扎比"
  ],
  [
    "Sharjah",
    "الشارقة",
    "Шарджа",
    "Charjah",
    "شارجہ",
    "Sharjah",
    "沙迦"
  ],
  [
    "Ajman",
    "عجمان",
    "Аджман",
    "Ajman",
    "عجمان",
    "Ajman",
    "阿治曼"
  ],
  [
    "Ras Al Khaimah",
    "رأس الخيمة",
    "Рас-эль-Хайма",
    "Ras el Khaïmah",
    "راس الخیمہ",
    "Ras Al Khaimah",
    "哈伊马角"
  ],
  [
    "Fujairah",
    "الفجيرة",
    "Фуджейра",
    "Fujaïrah",
    "فجیرہ",
    "Fujairah",
    "富查伊拉"
  ],
  [
    "Umm Al Quwain",
    "أم القيوين",
    "Умм-эль-Кайвайн",
    "Oumm al Qaïwaïn",
    "ام القیوین",
    "Umm Al Quwain",
    "乌姆盖万"
  ],
  [
    "Find group deals or request a custom offer from venues.",
    "ابحث عن عروض المجموعات أو اطلب عرضاً مخصصاً من الأماكن.",
    "Найдите групповые предложения или запросите индивидуальный вариант у заведений.",
    "Trouvez des offres de groupe ou demandez un devis personnalisé aux établissements.",
    "گروپ آفرز تلاش کریں یا مقامات سے حسب ضرورت پیشکش مانگیں۔",
    "Vind groepaanbiedinge of versoek ’n pasgemaakte aanbod by plekke.",
    "查找团体优惠，或向场馆申请定制报价。"
  ],
  [
    "Enter your total group budget, not your budget per person.",
    "أدخل إجمالي ميزانية المجموعة، وليس ميزانية الفرد.",
    "Введите общий бюджет группы, а не сумму на человека.",
    "Indiquez le budget total du groupe, et non le budget par personne.",
    "فی فرد نہیں، پورے گروپ کا کل بجٹ درج کریں۔",
    "Voer die totale groepbegroting in, nie die begroting per persoon nie.",
    "请输入团体总预算，而非每人预算。"
  ],
  [
    "Share the group size, city and budget above. Approved matching venues can send you offers. No payment or booking is made by posting a request.",
    "شارك عدد الضيوف والمدينة والميزانية أعلاه. يمكن للأماكن المعتمدة والمناسبة إرسال عروض لك. إرسال الطلب لا يعني الحجز أو الدفع.",
    "Укажите размер группы, город и бюджет. Подходящие одобренные заведения смогут прислать предложения. Запрос не является оплатой или бронированием.",
    "Indiquez la taille du groupe, la ville et le budget. Les établissements approuvés correspondants peuvent vous proposer des offres. La demande n’effectue ni paiement ni réservation.",
    "اوپر گروپ کا حجم، شہر اور بجٹ درج کریں۔ موزوں منظور شدہ مقامات آپ کو آفر بھیج سکتے ہیں۔ درخواست بھیجنے سے نہ بکنگ ہوتی ہے نہ ادائیگی۔",
    "Deel die groepgrootte, stad en begroting hierbo. Gepaste goedgekeurde plekke kan aanbiedinge stuur. ’n Versoek is nie ’n betaling of bespreking nie.",
    "请填写团体人数、城市和预算。符合条件的已审核场馆可以发送报价。提交申请不会产生付款或预订。"
  ],
  [
    "Sign in to post a request",
    "سجّل الدخول لإرسال طلب",
    "Войдите, чтобы отправить запрос",
    "Connectez-vous pour envoyer une demande",
    "درخواست بھیجنے کے لیے لاگ اِن کریں",
    "Meld aan om ’n versoek te stuur",
    "登录后提交申请"
  ],
  [
    "View offer",
    "عرض التفاصيل",
    "Посмотреть предложение",
    "Voir l’offre",
    "آفر دیکھیں",
    "Bekyk aanbod",
    "查看优惠"
  ],
  [
    "Published per-guest offers within your total budget. Prices and availability must be checked before booking; extras and travel are not included.",
    "عروض منشورة بسعر للفرد ضمن ميزانيتك الإجمالية. تحقق من الأسعار والتوافر قبل الحجز؛ لا تشمل التكاليف الإضافية والتنقل.",
    "Опубликованные предложения с ценой на гостя в вашем бюджете. Проверьте цены и наличие перед бронированием; доплаты и проезд не включены.",
    "Offres publiées à prix par personne dans votre budget total. Vérifiez les prix et disponibilités avant de réserver ; suppléments et transport non inclus.",
    "آپ کے کل بجٹ میں شائع شدہ فی مہمان آفرز۔ بکنگ سے پہلے قیمت اور دستیابی چیک کریں؛ اضافی اخراجات اور سفر شامل نہیں۔",
    "Gepubliseerde aanbiedinge per gas binne jou totale begroting. Kontroleer pryse en beskikbaarheid voor bespreking; ekstras en vervoer is uitgesluit.",
    "总预算内已发布的按人计价优惠。预订前请核实价格与余位；不含额外费用和交通。"
  ],
  [
    "No comparable per-guest offer fits these filters. Ask venues for a group quote below.",
    "لا توجد عروض مماثلة بسعر للفرد تطابق هذه الخيارات. اطلب عرض سعر للمجموعة أدناه.",
    "Нет подходящего предложения с ценой за гостя. Запросите групповой расчёт ниже.",
    "Aucune offre comparable par personne ne correspond à ces critères. Demandez un devis de groupe ci-dessous.",
    "ان شرائط کے مطابق فی مہمان کوئی مناسب آفر نہیں۔ نیچے گروپ کی قیمت طلب کریں۔",
    "Geen vergelykbare aanbod per gas pas by dié filters nie. Vra hieronder vir ’n groepkwotasie.",
    "没有符合筛选条件的按人计价优惠。请在下方申请团体报价。"
  ],
  [
    "total",
    "الإجمالي",
    "всего",
    "au total",
    "کل",
    "totaal",
    "总计"
  ],
  [
    "per guest",
    "لكل ضيف",
    "за гостя",
    "par personne",
    "فی مہمان",
    "per gas",
    "每人"
  ],
  [
    "remaining",
    "المتبقي",
    "остаток",
    "restants",
    "باقی",
    "oor",
    "剩余"
  ],
  [
    "guests",
    "ضيوف",
    "гостей",
    "participants",
    "مہمان",
    "gaste",
    "人"
  ],
  [
    "Budget",
    "الميزانية",
    "Бюджет",
    "Budget",
    "بجٹ",
    "Begroting",
    "预算"
  ],
  [
    "Request posted. Real venue offers will appear here if a venue responds.",
    "تم إرسال الطلب. ستظهر عروض الأماكن الفعلية هنا إذا ردت إحدى المنشآت.",
    "Запрос отправлен. Ответы заведений появятся здесь, когда они поступят.",
    "Demande envoyée. Les offres des établissements apparaîtront ici s’ils répondent.",
    "درخواست بھیج دی گئی۔ مقامات کے جواب آنے پر حقیقی آفرز یہاں دکھیں گی۔",
    "Versoek gestuur. Werklike aanbiedinge sal hier verskyn as ’n plek reageer.",
    "申请已提交。场馆回复后，真实报价将显示在此处。"
  ],
  [
    "Example: 5 guests, birthday package with play time and food. No names, phone numbers or emails.",
    "مثال: 5 ضيوف، باقة عيد ميلاد تشمل وقت اللعب والطعام. لا تذكر أسماء أو أرقام هواتف أو بريد إلكتروني.",
    "Пример: 5 гостей, пакет на день рождения с играми и едой. Без имён, телефонов и электронной почты.",
    "Exemple : 5 participants, formule anniversaire avec jeux et repas. Aucun nom, téléphone ni e-mail.",
    "مثال: 5 مہمان، سالگرہ پیکج میں کھیل اور کھانا۔ نام، فون نمبر یا ای میل نہ دیں۔",
    "Voorbeeld: 5 gaste, verjaardagsplan met speeltyd en kos. Geen name, telefoonnommers of e-posse.",
    "示例：5人，含游玩与餐饮的生日套餐。请勿填写姓名、电话号码或电子邮件。"
  ],
  [
    "Only describe the event. Do not share children's names, contact details or other private information. Matching venues can see this description.",
    "صِف المناسبة فقط. لا تشارك أسماء الأطفال أو معلومات الاتصال أو أي بيانات خاصة. يمكن للأماكن المناسبة الاطلاع على هذا الوصف.",
    "Опишите только событие. Не указывайте имена детей, контакты или личные данные. Подходящие заведения увидят описание.",
    "Décrivez uniquement l’événement. Ne partagez pas de noms d’enfants, de coordonnées ni de données privées. Les établissements correspondants peuvent lire cette description.",
    "صرف تقریب کی تفصیل دیں۔ بچوں کے نام، رابطے یا نجی معلومات شیئر نہ کریں۔ موزوں مقامات یہ تفصیل دیکھ سکتے ہیں۔",
    "Beskryf slegs die geleentheid. Moenie kinders se name, kontakbesonderhede of ander private inligting deel nie. Gepaste plekke kan dit sien.",
    "仅描述活动。请勿分享儿童姓名、联系方式或其他私人信息。符合条件的场馆可以查看此描述。"
  ],
  [
    "No requests yet.",
    "لا توجد طلبات بعد.",
    "Запросов пока нет.",
    "Aucune demande pour le moment.",
    "ابھی کوئی درخواست نہیں۔",
    "Nog geen versoeke nie.",
    "暂无申请。"
  ],
  [
    "Awaiting venue response.",
    "بانتظار رد المكان.",
    "Ожидается ответ заведения.",
    "En attente d’une réponse.",
    "مقام کے جواب کا انتظار ہے۔",
    "Wag op die plek se antwoord.",
    "等待场馆回复。"
  ],
  [
    "open",
    "مفتوح",
    "Открыт",
    "Ouverte",
    "کھلی",
    "Oop",
    "待报价"
  ],
  [
    "selected",
    "تم الاختيار",
    "Выбран",
    "Sélectionnée",
    "منتخب",
    "Gekies",
    "已选择"
  ],
  [
    "cancelled",
    "ملغى",
    "Отменён",
    "Annulée",
    "منسوخ",
    "Gekanselleer",
    "已取消"
  ],
  [
    "expired",
    "منتهي",
    "Истёк",
    "Expirée",
    "میعاد ختم",
    "Verval",
    "已过期"
  ],
  [
    "Offer selected. Contact Spotera support to arrange confirmation; not a booking or payment.",
    "تم اختيار العرض. تواصل مع دعم سبوتيرا لترتيب التأكيد؛ هذا ليس حجزاً أو دفعاً.",
    "Предложение выбрано. Свяжитесь с поддержкой Spotera для подтверждения; это не бронирование и не оплата.",
    "Offre sélectionnée. Contactez Spotera pour organiser la confirmation ; ce n’est ni une réservation ni un paiement.",
    "آفر منتخب ہو گئی۔ تصدیق کے لیے اسپاٹیرا سپورٹ سے رابطہ کریں؛ یہ بکنگ یا ادائیگی نہیں۔",
    "Aanbod gekies. Kontak Spotera-ondersteuning vir bevestiging; dit is nie ’n bespreking of betaling nie.",
    "已选择报价。请联系Spotera客服安排确认；这并非预订或付款。"
  ],
  [
    "Contact support",
    "تواصل مع الدعم",
    "Связаться с поддержкой",
    "Contacter l’assistance",
    "سپورٹ سے رابطہ کریں",
    "Kontak ondersteuning",
    "联系客服"
  ],
  [
    "Offer selected. Final arrangements must be confirmed with Spotera support.",
    "تم اختيار العرض. يجب تأكيد الترتيبات النهائية مع دعم سبوتيرا.",
    "Предложение выбрано. Подтвердите окончательные условия с поддержкой Spotera.",
    "Offre choisie. Les arrangements définitifs doivent être confirmés avec Spotera.",
    "آفر منتخب ہو گئی۔ حتمی انتظامات اسپاٹیرا سپورٹ سے تصدیق کروائیں۔",
    "Aanbod gekies. Finale reëlings moet met Spotera-ondersteuning bevestig word.",
    "已选择报价。最终安排须经Spotera客服确认。"
  ],
  [
    "New requests matching your city and venue category. Quote the entire group, including fees, within the customer's budget. Selected offers are leads, not paid sales.",
    "طلبات جديدة تطابق مدينتك وفئة منشأتك. قدم سعراً للمجموعة كاملة شاملاً الرسوم ضمن ميزانية العميل. العروض المختارة فرص تواصل وليست مبيعات مدفوعة.",
    "Новые запросы по вашему городу и категории. Укажите цену всей группы со сборами в бюджете клиента. Выбранные предложения — заявки, а не оплаченные продажи.",
    "Nouvelles demandes correspondant à votre ville et catégorie. Proposez un prix pour tout le groupe, frais inclus, dans le budget du client. Une offre choisie est un contact, pas une vente payée.",
    "آپ کے شہر اور مقام کی قسم سے ملتی نئی درخواستیں۔ فیس سمیت پورے گروپ کی قیمت صارف کے بجٹ میں دیں۔ منتخب آفرز ممکنہ گاہک ہیں، ادا شدہ فروخت نہیں۔",
    "Nuwe versoeke wat by jou stad en kategorie pas. Kwoteer vir die hele groep, fooie ingesluit, binne die kliënt se begroting. Gekose aanbiedinge is leidrade, nie betaalde verkope nie.",
    "与您的城市及场馆类别匹配的新申请。请在客户预算内提供包含费用的团体总报价。选中的报价属于潜在线索，并非已付款销售。"
  ],
  [
    "No matching requests yet.",
    "لا توجد طلبات مطابقة بعد.",
    "Подходящих запросов пока нет.",
    "Aucune demande correspondante.",
    "ابھی کوئی موزوں درخواست نہیں۔",
    "Nog geen passende versoeke nie.",
    "暂无匹配申请。"
  ],
  [
    "Selected by customer — contact Spotera support to confirm",
    "اختاره العميل — تواصل مع دعم سبوتيرا للتأكيد",
    "Выбрано клиентом — свяжитесь с поддержкой Spotera",
    "Choisie par le client — contactez Spotera pour confirmer",
    "صارف نے منتخب کیا — تصدیق کے لیے اسپاٹیرا سپورٹ سے رابطہ کریں",
    "Deur kliënt gekies — kontak Spotera-ondersteuning om te bevestig",
    "客户已选择，请联系Spotera客服确认"
  ],
  [
    "Quote sent",
    "تم إرسال عرض السعر",
    "Предложение отправлено",
    "Devis envoyé",
    "قیمت کی پیشکش بھیج دی گئی",
    "Kwotasie gestuur",
    "报价已发送"
  ],
  [
    "Request closed",
    "تم إغلاق الطلب",
    "Запрос закрыт",
    "Demande clôturée",
    "درخواست بند",
    "Versoek gesluit",
    "申请已关闭"
  ],
  [
    "Quote sent to customer.",
    "تم إرسال عرض السعر للعميل.",
    "Предложение отправлено клиенту.",
    "Devis envoyé au client.",
    "قیمت کی پیشکش صارف کو بھیج دی گئی۔",
    "Kwotasie aan kliënt gestuur.",
    "报价已发送给客户。"
  ],
  [
    "Total quote (AED)",
    "إجمالي عرض السعر (درهم)",
    "Общая стоимость (дирхамы)",
    "Devis total (AED)",
    "کل قیمت (درہم)",
    "Totale kwotasie (AED)",
    "总报价（迪拉姆）"
  ],
  [
    "Package inclusions",
    "محتويات الباقة",
    "Что входит в пакет",
    "Prestations incluses",
    "پیکج میں شامل اشیا",
    "Pakketinsluitings",
    "套餐包含内容"
  ],
  [
    "Unable to complete request. Please try again.",
    "تعذّر إكمال الطلب. يرجى المحاولة مرة أخرى.",
    "Не удалось выполнить запрос. Попробуйте ещё раз.",
    "Impossible de traiter la demande. Réessayez.",
    "درخواست مکمل نہیں ہو سکی۔ دوبارہ کوشش کریں۔",
    "Kon nie die versoek voltooi nie. Probeer weer.",
    "无法完成申请，请重试。"
  ],
  [
    "Check your date, group size, budget and details. Do not include contact information.",
    "تحقق من التاريخ وعدد الضيوف والميزانية والتفاصيل. لا تدرج معلومات الاتصال.",
    "Проверьте дату, состав группы, бюджет и описание. Не указывайте контакты.",
    "Vérifiez la date, le nombre de participants, le budget et les détails. N’incluez pas de coordonnées.",
    "تاریخ، مہمانوں کی تعداد، بجٹ اور تفصیلات چیک کریں۔ رابطے کی معلومات شامل نہ کریں۔",
    "Kontroleer datum, groepgrootte, begroting en besonderhede. Moenie kontakbesonderhede insluit nie.",
    "请核对日期、人数、预算与详情，不要填写联系方式。"
  ],
  [
    "Request limit reached. Please try again later.",
    "بلغت الحد الأقصى للطلبات. يرجى المحاولة لاحقاً.",
    "Достигнут лимит запросов. Попробуйте позже.",
    "Limite de demandes atteinte. Réessayez plus tard.",
    "درخواستوں کی حد پوری ہو گئی۔ بعد میں کوشش کریں۔",
    "Versoeklimiet bereik. Probeer later weer.",
    "已达到申请上限，请稍后重试。"
  ],
  [
    "Access denied. Sign in or contact support.",
    "الوصول مرفوض. سجّل الدخول أو تواصل مع الدعم.",
    "Доступ запрещён. Войдите или обратитесь в поддержку.",
    "Accès refusé. Connectez-vous ou contactez l’assistance.",
    "رسائی نہیں ملی۔ لاگ اِن کریں یا سپورٹ سے رابطہ کریں۔",
    "Toegang geweier. Meld aan of kontak ondersteuning.",
    "访问被拒绝，请登录或联系客服。"
  ],
  [
    "This request is no longer available. Refresh and try again.",
    "هذا الطلب لم يعد متاحاً. حدّث الصفحة وحاول مرة أخرى.",
    "Запрос больше недоступен. Обновите страницу и повторите попытку.",
    "Cette demande n’est plus disponible. Actualisez et réessayez.",
    "یہ درخواست اب دستیاب نہیں۔ تازہ کریں اور دوبارہ کوشش کریں۔",
    "Hierdie versoek is nie meer beskikbaar nie. Verfris en probeer weer.",
    "此申请已不可用，请刷新后重试。"
  ],
  [
    "Continue with Google",
    "المتابعة باستخدام جوجل",
    "Продолжить через Google",
    "Continuer avec Google",
    "گوگل کے ساتھ جاری رکھیں",
    "Gaan voort met Google",
    "使用Google继续"
  ],
  [
    "Continue with Apple",
    "المتابعة باستخدام آبل",
    "Продолжить через Apple",
    "Continuer avec Apple",
    "ایپل کے ساتھ جاری رکھیں",
    "Gaan voort met Apple",
    "使用Apple继续"
  ],
  [
    "Continue with email",
    "المتابعة بالبريد الإلكتروني",
    "Продолжить по электронной почте",
    "Continuer par e-mail",
    "ای میل سے جاری رکھیں",
    "Gaan voort met e-pos",
    "使用电子邮件继续"
  ],
  [
    "or",
    "أو",
    "или",
    "ou",
    "یا",
    "of",
    "或"
  ],
  [
    "Google & Apple sign-in coming soon. Use email or browse as a guest.",
    "تسجيل الدخول عبر جوجل وآبل قريباً. استخدم البريد الإلكتروني أو تصفح كضيف.",
    "Вход через Google и Apple появится позже. Используйте электронную почту или гостевой режим.",
    "La connexion Google et Apple arrive bientôt. Utilisez votre e-mail ou continuez sans compte.",
    "گوگل اور ایپل لاگ اِن جلد دستیاب ہوگا۔ ای میل یا مہمان موڈ استعمال کریں۔",
    "Google- en Apple-aanmelding kom binnekort. Gebruik e-pos of blaai as gas.",
    "Google和Apple登录即将推出。请使用电子邮件或以访客身份浏览。"
  ],
  [
    "Explore deals without an account",
    "تصفح العروض دون حساب",
    "Просматривайте предложения без аккаунта",
    "Explorer les offres sans compte",
    "اکاؤنٹ کے بغیر آفرز دیکھیں",
    "Verken aanbiedinge sonder ’n rekening",
    "无需账户即可浏览优惠"
  ],
  [
    "Family enjoying a day out",
    "عائلة تستمتع بيوم ترفيهي",
    "Семья на прогулке",
    "Famille profitant d’une sortie",
    "سیر سے لطف اندوز خاندان",
    "Gesin geniet ’n uitstappie",
    "一家人享受户外时光"
  ],
  [
    "Welcome! Browsing UAE family deals as a Guest.",
    "مرحباً! أنت تتصفح عروض العائلات في الإمارات كضيف.",
    "Добро пожаловать! Вы просматриваете семейные предложения ОАЭ как гость.",
    "Bienvenue ! Explorez les offres familiales des Émirats en tant qu’invité.",
    "خوش آمدید! آپ بطور مہمان امارات کی خاندانی آفرز دیکھ رہے ہیں۔",
    "Welkom! Jy blaai as gas deur gesinsaanbiedinge in die VAE.",
    "欢迎！您正在以访客身份浏览阿联酋家庭优惠。"
  ],
  [
    "Waterparks",
    "حدائق مائية",
    "Аквапарки",
    "Parcs aquatiques",
    "واٹر پارکس",
    "Waterparke",
    "水上乐园"
  ],
  [
    "Indoor Play",
    "مناطق اللعب الداخلية",
    "Крытые игровые зоны",
    "Aires de jeux couvertes",
    "انڈور کھیل",
    "Binnenshuise speelplekke",
    "室内游乐"
  ],
  [
    "Food & Dining",
    "المطاعم والمأكولات",
    "Еда и рестораны",
    "Restauration",
    "کھانا اور ریستوران",
    "Kos en eetplekke",
    "美食餐饮"
  ],
  [
    "All",
    "الكل",
    "Все",
    "Tout",
    "سب",
    "Alles",
    "全部"
  ],
  [
    "Discover SpoteraDeals",
    "اكتشف سبوتيرا ديلز",
    "Откройте SpoteraDeals",
    "Découvrez SpoteraDeals",
    "اسپاٹیرا ڈیلز دریافت کریں",
    "Ontdek SpoteraDeals",
    "探索SpoteraDeals"
  ],
  [
    "Explore Experiences",
    "استكشف التجارب",
    "Посмотреть впечатления",
    "Explorer les expériences",
    "تجربات دریافت کریں",
    "Verken ervarings",
    "探索体验"
  ],
  [
    "Dubai Deals",
    "عروض دبي",
    "Предложения Дубая",
    "Offres à Dubaï",
    "دبئی کی آفرز",
    "Doebai-aanbiedinge",
    "迪拜优惠"
  ],
  [
    "Abu Dhabi Deals",
    "عروض أبوظبي",
    "Предложения Абу-Даби",
    "Offres à Abou Dhabi",
    "ابوظہبی کی آفرز",
    "Abu Dhabi-aanbiedinge",
    "阿布扎比优惠"
  ],
  [
    "Dining Offers",
    "عروض المطاعم",
    "Предложения ресторанов",
    "Offres de restauration",
    "کھانے کی آفرز",
    "Restaurantaanbiedinge",
    "餐饮优惠"
  ],
  [
    "About SpoteraDeals",
    "عن سبوتيرا ديلز",
    "О SpoteraDeals",
    "À propos de SpoteraDeals",
    "اسپاٹیرا ڈیلز کے بارے میں",
    "Oor SpoteraDeals",
    "关于SpoteraDeals"
  ],
  [
    "Contact & Support",
    "التواصل والدعم",
    "Контакты и поддержка",
    "Contact et assistance",
    "رابطہ اور سپورٹ",
    "Kontak en ondersteuning",
    "联系与支持"
  ],
  [
    "Online card payments are not enabled yet. A paid booking or ticket is confirmed only after payment verification. Existing refund points may be used when sufficient.",
    "الدفع بالبطاقة عبر الإنترنت غير متاح حالياً. لا يُؤكد الحجز المدفوع أو التذكرة قبل التحقق من الدفع. يمكن استخدام نقاط الاسترداد إذا كانت كافية.",
    "Онлайн-оплата картой пока недоступна. Оплаченное бронирование или билет подтверждаются только после проверки платежа. Можно использовать достаточный баланс возвратных баллов.",
    "Le paiement par carte en ligne n’est pas encore activé. La réservation payante ou le billet n’est confirmé qu’après vérification du paiement. Les points de remboursement disponibles peuvent être utilisés s’ils sont suffisants.",
    "آن لائن کارڈ ادائیگی ابھی فعال نہیں۔ ادا شدہ بکنگ یا ٹکٹ صرف ادائیگی کی تصدیق کے بعد منظور ہوتا ہے۔ کافی ریفنڈ پوائنٹس استعمال کیے جا سکتے ہیں۔",
    "Aanlyn kaartbetalings is nog nie geaktiveer nie. Betaalde besprekings of kaartjies word eers ná betalingsverifikasie bevestig. Genoeg terugbetalingspunte kan gebruik word.",
    "在线银行卡支付尚未启用。付费预订或门票仅在付款核验后确认。退款积分余额充足时可使用。"
  ],
  [
    "My points",
    "نقاطي",
    "Мои баллы",
    "Mes points",
    "میرے پوائنٹس",
    "My punte",
    "我的积分"
  ],
  [
    "Collect points and enjoy more family perks",
    "اجمع النقاط واستمتع بمزيد من مزايا العائلة",
    "Копите баллы и получайте больше семейных преимуществ",
    "Cumulez des points et profitez de plus d’avantages familiaux",
    "پوائنٹس جمع کریں اور خاندانی فوائد سے لطف اٹھائیں",
    "Versamel punte en geniet meer gesinsvoordele",
    "积累积分，享受更多家庭福利"
  ],
  [
    "Points toward next reward",
    "النقاط نحو المكافأة التالية",
    "Баллы до следующей награды",
    "Points vers la prochaine récompense",
    "اگلے انعام کے لیے پوائنٹس",
    "Punte na volgende beloning",
    "距下一奖励的积分"
  ],
  [
    "points",
    "نقاط",
    "баллов",
    "points",
    "پوائنٹس",
    "punte",
    "积分"
  ],
  [
    "Your next reward level is unlocked!",
    "تم فتح مستوى المكافأة التالي!",
    "Следующий уровень наград открыт!",
    "Votre prochain niveau de récompense est débloqué !",
    "اگلے انعام کا لیول کھل گیا!",
    "Jou volgende beloningsvlak is ontsluit!",
    "已解锁下一奖励等级！"
  ],
  [
    "points until your next reward level",
    "نقطة حتى مستوى المكافأة التالي",
    "баллов до следующего уровня",
    "points avant le prochain niveau",
    "اگلے انعام کے لیول تک پوائنٹس",
    "punte tot jou volgende beloningsvlak",
    "积分即可达到下一奖励等级"
  ],
  [
    "Explore rewards",
    "استكشف المكافآت",
    "Посмотреть награды",
    "Explorer les récompenses",
    "انعامات دیکھیں",
    "Verken belonings",
    "探索奖励"
  ],
  [
    "My passes",
    "تذاكري",
    "Мои билеты",
    "Mes pass",
    "میرے پاس",
    "My passe",
    "我的通行证"
  ],
  [
    "Available booking credit",
    "رصيد الحجز المتاح",
    "Доступный кредит на бронирование",
    "Crédit de réservation disponible",
    "دستیاب بکنگ کریڈٹ",
    "Beskikbare besprekingskrediet",
    "可用预订余额"
  ],
  [
    "Credit issued as in-app points for eligible cancellations",
    "رصيد الإلغاءات المؤهلة يُصدر كنقاط داخل التطبيق",
    "Кредит за допустимые отмены начисляется баллами в приложении",
    "Crédit accordé en points dans l’application pour les annulations éligibles",
    "اہل منسوخیوں کے لیے ایپ میں پوائنٹس کی صورت میں کریڈٹ",
    "Krediet as inprogram-punte vir geskikte kansellasies",
    "符合条件的取消将发放应用内积分"
  ],
  [
    "Points activity",
    "سجل النقاط",
    "История баллов",
    "Historique des points",
    "پوائنٹس کی سرگرمی",
    "Punteaktiwiteit",
    "积分明细"
  ],
  [
    "Your points activity will appear here after qualifying bookings.",
    "سيظهر سجل نقاطك هنا بعد الحجوزات المؤهلة.",
    "История баллов появится здесь после подходящих бронирований.",
    "Votre historique de points apparaîtra ici après les réservations éligibles.",
    "اہل بکنگ کے بعد پوائنٹس کی سرگرمی یہاں دکھے گی۔",
    "Jou punteaktiwiteit sal ná kwalifiserende besprekings hier verskyn.",
    "符合条件的预订后，积分明细将显示在此处。"
  ],
  [
    "Budget planner",
    "مخطط الميزانية",
    "Планировщик бюджета",
    "Planificateur de budget",
    "بجٹ پلانر",
    "Begrotingsbeplanner",
    "预算规划器"
  ],
  [
    "Help mode",
    "وضع المساعدة",
    "Режим помощи",
    "Mode assistance",
    "مدد کا موڈ",
    "Hulpmodus",
    "帮助模式"
  ],
  [
    "SpoteraDeals is taking longer than expected to open.",
    "يستغرق فتح سبوتيرا ديلز وقتاً أطول من المتوقع.",
    "SpoteraDeals открывается дольше обычного.",
    "SpoteraDeals met plus de temps que prévu à s’ouvrir.",
    "اسپاٹیرا ڈیلز کھلنے میں معمول سے زیادہ وقت لے رہا ہے۔",
    "SpoteraDeals neem langer as verwag om oop te maak.",
    "SpoteraDeals打开时间超出预期。"
  ],
  [
    "Try again",
    "حاول مرة أخرى",
    "Попробовать снова",
    "Réessayer",
    "دوبارہ کوشش کریں",
    "Probeer weer",
    "重试"
  ],
  [
    "SpoteraDeals — discover your next great day out",
    "سبوتيرا ديلز — اكتشف يومك المميز القادم",
    "SpoteraDeals — откройте свой следующий день отдыха",
    "SpoteraDeals — découvrez votre prochaine belle sortie",
    "اسپاٹیرا ڈیلز — اپنی اگلی شاندار سیر دریافت کریں",
    "SpoteraDeals — ontdek jou volgende wonderlike uitstappie",
    "SpoteraDeals — 发现下一次美好出行"
  ],
  [
    "Discover dining offers, attractions, activities and experiences across the UAE. Explore family-friendly places on your own, as a couple, with friends or with family. Check each venue’s prices, availability and terms before booking.",
    "اكتشف عروض المطاعم والمعالم والأنشطة والتجارب في الإمارات. استكشف أماكن مناسبة للعائلات بمفردك أو مع شريكك أو أصدقائك أو عائلتك. تحقق من الأسعار والتوافر والشروط قبل الحجز.",
    "Откройте рестораны, достопримечательности, занятия и впечатления по всей ОАЭ. Посещайте семейные места самостоятельно, вдвоём, с друзьями или семьёй. Перед бронированием проверьте цены, наличие и условия.",
    "Découvrez les restaurants, attractions, activités et expériences aux Émirats. Explorez des lieux adaptés aux familles, seul, en couple, entre amis ou en famille. Vérifiez les prix, disponibilités et conditions avant de réserver.",
    "امارات بھر میں کھانے کی آفرز، دیدنی مقامات، سرگرمیاں اور تجربات دریافت کریں۔ اکیلے، جوڑے میں، دوستوں یا خاندان کے ساتھ موزوں مقامات دیکھیں۔ بکنگ سے پہلے قیمت، دستیابی اور شرائط چیک کریں۔",
    "Ontdek eetaanbiedinge, besienswaardighede, aktiwiteite en ervarings regoor die VAE. Verken gesinsvriendelike plekke alleen, as ’n paartjie, saam met vriende of familie. Kontroleer pryse, beskikbaarheid en voorwaardes voor bespreking.",
    "探索阿联酋各地的餐饮优惠、景点、活动和体验。您可以独自、与伴侣、朋友或家人一起探索适合家庭的场所。预订前请核实场馆价格、余位及条款。"
  ],
  [
    "Family profiles",
    "ملفات العائلة",
    "Семейные профили",
    "Profils familiaux",
    "خاندانی پروفائلز",
    "Gesinsprofiele",
    "家庭资料"
  ],
  [
    "Save children’s ages for quicker bookings. Names and birth dates are not needed.",
    "احفظ أعمار الأطفال لحجز أسرع. لا حاجة للأسماء أو تواريخ الميلاد.",
    "Сохраните возраст детей для быстрого бронирования. Имена и даты рождения не нужны.",
    "Enregistrez l’âge des enfants pour réserver plus vite. Les noms et dates de naissance ne sont pas nécessaires.",
    "تیز بکنگ کے لیے بچوں کی عمر محفوظ کریں۔ نام اور تاریخ پیدائش درکار نہیں۔",
    "Stoor kinders se ouderdomme vir vinniger besprekings. Name en geboortedatums is nie nodig nie.",
    "保存儿童年龄以快速预订，无需姓名和出生日期。"
  ],
  [
    "Child age",
    "عمر الطفل",
    "Возраст ребёнка",
    "Âge de l’enfant",
    "بچے کی عمر",
    "Kind se ouderdom",
    "儿童年龄"
  ],
  [
    "Remove child",
    "إزالة طفل",
    "Удалить ребёнка",
    "Supprimer l’enfant",
    "بچہ ہٹائیں",
    "Verwyder kind",
    "移除儿童"
  ],
  [
    "Add child",
    "إضافة طفل",
    "Добавить ребёнка",
    "Ajouter un enfant",
    "بچہ شامل کریں",
    "Voeg kind by",
    "添加儿童"
  ],
  [
    "Save family profile",
    "حفظ ملف العائلة",
    "Сохранить семейный профиль",
    "Enregistrer le profil familial",
    "خاندانی پروفائل محفوظ کریں",
    "Stoor gesinsprofiel",
    "保存家庭资料"
  ],
  [
    "Saved to your account",
    "تم الحفظ في حسابك",
    "Сохранено в вашем аккаунте",
    "Enregistré dans votre compte",
    "آپ کے اکاؤنٹ میں محفوظ ہوگیا",
    "In jou rekening gestoor",
    "已保存至您的账户"
  ],
  [
    "Could not save. Try again.",
    "تعذّر الحفظ. حاول مرة أخرى.",
    "Не удалось сохранить. Попробуйте снова.",
    "Échec de l’enregistrement. Réessayez.",
    "محفوظ نہیں ہو سکا۔ دوبارہ کوشش کریں۔",
    "Kon nie stoor nie. Probeer weer.",
    "无法保存，请重试。"
  ],
  [
    "Quantity",
    "العدد",
    "Количество",
    "Quantité",
    "تعداد",
    "Hoeveelheid",
    "数量"
  ],
  [
    "Category inspiration — venue may differ",
    "صورة توضيحية — قد يختلف المكان",
    "Иллюстративное фото — место может отличаться",
    "Photo indicative — le lieu peut différer",
    "مثالی تصویر — مقام مختلف ہو سکتا ہے",
    "Illustrasieprent — plek kan verskil",
    "类别示意图 — 实际场地可能不同"
  ],
  [
    "Filter by city",
    "التصفية حسب المدينة",
    "Фильтр по городу",
    "Filtrer par ville",
    "شہر کے مطابق فلٹر کریں",
    "Filtreer volgens stad",
    "按城市筛选"
  ],
  [
    "More",
    "المزيد",
    "Ещё",
    "Plus",
    "مزید",
    "Meer",
    "更多"
  ],
  [
    "Choose a valid date and time.",
    "اختر تاريخاً ووقتاً صالحين.",
    "Выберите подходящую дату и время.",
    "Choisissez une date et une heure valides.",
    "درست تاریخ اور وقت منتخب کریں۔",
    "Kies ’n geldige datum en tyd.",
    "请选择有效日期与时间。"
  ],
  [
    "Sign In To Book",
    "سجّل الدخول للحجز",
    "Войдите для бронирования",
    "Connectez-vous pour réserver",
    "بکنگ کے لیے لاگ اِن کریں",
    "Meld aan om te bespreek",
    "登录后预订"
  ],
  [
    "Main navigation",
    "التنقل الرئيسي",
    "Основная навигация",
    "Navigation principale",
    "مرکزی نیویگیشن",
    "Hoofnavigasie",
    "主导航"
  ],
  [
    "Plan",
    "خطط",
    "План",
    "Planifier",
    "منصوبہ",
    "Beplan",
    "规划"
  ],
  ["UAE family fun made easy","مرح عائلي في الإمارات بكل سهولة","Семейный отдых в ОАЭ без хлопот","Les loisirs en famille aux Émirats, en toute simplicité","متحدہ عرب امارات میں خاندانی تفریح آسان","Gesinspret in die VAE, maklik gemaak","轻松畅享阿联酋亲子乐趣"],
  ["Illustrative category photo","صورة توضيحية للفئة","Иллюстрация категории","Photo indicative de la catégorie","زمرے کی مثالی تصویر","Illustrasie van die kategorie","类别示意图"],
  ["Preparing family passes and offers…","جارٍ تجهيز التذاكر والعروض العائلية…","Подготовка семейных билетов и предложений…","Préparation des billets et offres famille…","خاندانی ٹکٹ اور آفرز تیار ہو رہی ہیں…","Berei gesinspasse en aanbiedinge voor…","正在准备家庭门票与优惠…"],
  ["Loading SpoteraDeals content","جارٍ تحميل محتوى سبوتيرا ديلز","Загрузка контента SpoteraDeals","Chargement du contenu SpoteraDeals","SpoteraDeals کا مواد لوڈ ہو رہا ہے","Laai tans SpoteraDeals-inhoud","SpoteraDeals 内容加载中"],
  ["Discount","خصم","Скидка","Réduction","رعایت","Afslag","折扣"]
,
["Awaiting payment — no ticket issued","بانتظار الدفع — لم تُصدر تذكرة","Ожидается оплата — билет не выдан","En attente de paiement — aucun billet émis","ادائیگی کا انتظار ہے — ٹکٹ جاری نہیں ہوا","Wag op betaling — geen kaartjie uitgereik nie","等待付款 — 尚未出票"],
["Payment required","الدفع مطلوب","Требуется оплата","Paiement requis","ادائیگی ضروری ہے","Betaling vereis","需要付款"],
["Go back to profile","العودة إلى الملف الشخصي","Вернуться в профиль","Retour au profil","پروفائل پر واپس جائیں","Terug na profiel","返回个人资料"],
["Link copied!","تم نسخ الرابط!","Ссылка скопирована!","Lien copié !","لنک کاپی ہو گیا!","Skakel gekopieer!","链接已复制！"],
["Could not copy link","تعذّر نسخ الرابط","Не удалось скопировать ссылку","Impossible de copier le lien","لنک کاپی نہیں ہو سکا","Kon nie skakel kopieer nie","无法复制链接"],
["Saved to your favorites","تم الحفظ في المفضلة","Добавлено в избранное","Ajouté aux favoris","پسندیدہ میں محفوظ ہو گیا","By gunstelinge gestoor","已添加至收藏"],
["Removed from favorites","تمت الإزالة من المفضلة","Удалено из избранного","Retiré des favoris","پسندیدہ سے ہٹا دیا گیا","Uit gunstelinge verwyder","已从收藏移除"],
["Sign in to view your passes.","سجّل الدخول لعرض تذاكرك.","Войдите, чтобы посмотреть билеты.","Connectez-vous pour consulter vos billets.","اپنے ٹکٹ دیکھنے کے لیے سائن ان کریں۔","Meld aan om jou passe te sien.","登录后查看您的门票。"],
["Sign in or register to save deals to your favorites.","سجّل الدخول أو أنشئ حساباً لحفظ العروض في المفضلة.","Войдите или зарегистрируйтесь, чтобы сохранять предложения.","Connectez-vous ou inscrivez-vous pour enregistrer des offres.","آفرز پسندیدہ میں محفوظ کرنے کے لیے سائن ان کریں یا اکاؤنٹ بنائیں۔","Meld aan of registreer om aanbiedinge te stoor.","登录或注册后即可收藏优惠。"],
["Sign in to reserve this offer.","سجّل الدخول لحجز هذا العرض.","Войдите, чтобы забронировать предложение.","Connectez-vous pour réserver cette offre.","یہ آفر محفوظ کرنے کے لیے سائن ان کریں۔","Meld aan om hierdie aanbod te bespreek.","登录后预订此优惠。"],
["Sign in or register to book your family activity tickets online.","سجّل الدخول أو أنشئ حساباً لحجز تذاكر الأنشطة العائلية عبر الإنترنت.","Войдите или зарегистрируйтесь, чтобы забронировать семейные билеты онлайн.","Connectez-vous ou inscrivez-vous pour réserver vos billets famille en ligne.","خاندانی سرگرمیوں کے ٹکٹ آن لائن بک کرنے کے لیے سائن ان کریں یا اکاؤنٹ بنائیں۔","Meld aan of registreer om gesinsaktiwiteitskaartjies aanlyn te bespreek.","登录或注册后在线预订家庭活动门票。"],
["Spotera Tab Bar","شريط التنقل","Панель навигации","Barre de navigation","نیویگیشن بار","Navigasiebalk","底部导航栏"],
["Loading…","جارٍ التحميل…","Загрузка…","Chargement…","لوڈ ہو رہا ہے…","Laai tans…","加载中…"],
["Copy Link","نسخ الرابط","Копировать ссылку","Copier le lien","لنک کاپی کریں","Kopieer skakel","复制链接"],
["Save Deal","حفظ العرض","Сохранить предложение","Enregistrer l’offre","آفر محفوظ کریں","Stoor aanbod","收藏优惠"],
["Category photo · venue may differ","صورة توضيحية للفئة · قد يختلف المكان","Иллюстрация категории · место может отличаться","Photo indicative · le lieu peut différer","زمرے کی مثالی تصویر · مقام مختلف ہو سکتا ہے","Illustrasieprent · plek kan verskil","类别示意图 · 实际场地可能不同"],
["Sign in or create an account to proceed.","سجّل الدخول أو أنشئ حساباً للمتابعة.","Войдите или создайте аккаунт, чтобы продолжить.","Connectez-vous ou créez un compte pour continuer.","جاری رکھنے کے لیے سائن ان کریں یا اکاؤنٹ بنائیں۔","Meld aan of skep ’n rekening om voort te gaan.","登录或创建账户后继续。"],
["Redeemed","تم الاستخدام","Использован","Utilisé","استعمال ہو چکا","Gebruik","已核销"],
["Please try again.","يرجى المحاولة مرة أخرى.","Попробуйте ещё раз.","Veuillez réessayer.","دوبارہ کوشش کریں۔","Probeer asseblief weer.","请重试。"],
["No upcoming bookings","لا توجد حجوزات قادمة","Нет предстоящих бронирований","Aucune réservation à venir","کوئی آنے والی بکنگ نہیں","Geen komende besprekings nie","暂无即将到来的预订"],
["No completed bookings","لا توجد حجوزات مكتملة","Нет завершённых бронирований","Aucune réservation terminée","کوئی مکمل بکنگ نہیں","Geen voltooide besprekings nie","暂无已完成的预订"],
["No cancelled bookings","لا توجد حجوزات ملغاة","Нет отменённых бронирований","Aucune réservation annulée","کوئی منسوخ شدہ بکنگ نہیں","Geen gekanselleerde besprekings nie","暂无已取消的预订"],
["Venue directory","دليل الأماكن","Каталог мест","Guide des lieux","مقامات کی فہرست","Plekgids","场所目录"],
["Places to discover","أماكن للاكتشاف","Места для открытий","Lieux à découvrir","دریافت کرنے کے مقامات","Plekke om te ontdek","值得探索的场所"],
["Independent discovery listings. For current prices, availability and real venue photos, visit the official source. No Spotera booking or partnership is implied.","دليل مستقل. راجع المصدر الرسمي للأسعار الحالية والتوافر والصور الحقيقية للمكان. لا يتضمن هذا الدليل حجزاً أو شراكة مع سبوتيرا.","Независимый каталог. Актуальные цены, доступность и фотографии смотрите на официальном сайте. Размещение не означает бронирование или партнёрство со Spotera.","Annuaire indépendant. Consultez la source officielle pour les tarifs, disponibilités et photos. Aucune réservation ni aucun partenariat Spotera n’est impliqué.","آزاد فہرست۔ موجودہ قیمتوں، دستیابی اور اصل تصاویر کے لیے سرکاری ویب سائٹ دیکھیں۔ اس سے Spotera کی بکنگ یا شراکت داری مراد نہیں۔","Onafhanklike gids. Besoek die amptelike bron vir huidige pryse, beskikbaarheid en regte foto's. Geen Spotera-bespreking of vennootskap word geïmpliseer nie.","独立场所目录。请访问官方来源查看最新价格、可用性及真实照片。此信息不代表 Spotera 预订或合作关系。"],
["Official source & photos","المصدر الرسمي والصور","Официальный сайт и фото","Source officielle et photos","سرکاری ویب سائٹ اور تصاویر","Amptelike bron en foto's","官方来源及照片"],
["Show more places","عرض المزيد من الأماكن","Показать больше мест","Afficher plus de lieux","مزید مقامات دکھائیں","Wys meer plekke","查看更多场所"],
["Original venue description","الوصف الأصلي للمكان","Оригинальное описание места","Description originale du lieu","مقام کی اصل تفصیل","Oorspronklike plekbeskrywing","场所原始描述"],
["Soft play, toddler play and interactive activities.","ألعاب لينة وألعاب للصغار وأنشطة تفاعلية.","Мягкая игровая зона, игры для малышей и интерактивные занятия.","Jeux souples, espace tout-petits et activités interactives.","نرم کھیل، چھوٹے بچوں کے کھیل اور انٹرایکٹو سرگرمیاں۔","Sagte speel, kleuterpret en interaktiewe aktiwiteite.","软体游乐、幼儿游戏和互动活动。"],
["Waterfront café and separate supervised resident-dog experience.","مقهى على الواجهة المائية وتجربة منفصلة بإشراف للقاء الكلاب المقيمة.","Кафе на набережной и отдельное общение с постоянными собаками под присмотром.","Café au bord de l’eau et espace séparé supervisé avec les chiens résidents.","واٹر فرنٹ کیفے اور وہاں موجود کتوں کے ساتھ الگ نگرانی شدہ تجربہ۔","Waterfrontkafee en aparte, begeleide ervaring met inwonende honde.","滨水咖啡馆及独立的有工作人员监督的常驻犬互动体验。"],
["Kids arcade and cat café; supervision rules apply.","ألعاب إلكترونية للأطفال ومقهى قطط؛ تطبق قواعد الإشراف.","Детские игровые автоматы и котокафе; действуют правила присмотра.","Salle d’arcade pour enfants et café à chats ; règles de surveillance applicables.","بچوں کا آرکیڈ اور بلیوں کا کیفے؛ نگرانی کے اصول لاگو ہیں۔","Kinderarkade en katkafee; toesigreëls geld.","儿童电玩城和猫咖；须遵守监护规定。"],
["Indoor theme park with rides and themed zones.","مدينة ملاهٍ داخلية تضم ألعاباً ومناطق ذات طابع خاص.","Крытый тематический парк с аттракционами и тематическими зонами.","Parc à thème couvert avec attractions et zones thématiques.","انڈور تھیم پارک جس میں رائیڈز اور تھیم والے علاقے ہیں۔","Binnenshuise temapark met ritte en temasones.","设有游乐设施和主题区域的室内主题公园。"],
["Hands-on learning galleries and creative play.","معارض تعليمية عملية وألعاب إبداعية.","Интерактивные учебные галереи и творческие игры.","Galeries d’apprentissage interactif et jeux créatifs.","عملی سیکھنے کی گیلریاں اور تخلیقی کھیل۔","Praktiese leergalerye en kreatiewe spel.","动手学习展区与创意游戏。"],
["Indoor soft play, toddler activities and arts studio.","ألعاب لينة داخلية وأنشطة للصغار واستوديو فنون.","Крытая мягкая игровая зона, занятия для малышей и художественная студия.","Jeux souples en intérieur, activités pour tout-petits et atelier d’art.","انڈور نرم کھیل، چھوٹے بچوں کی سرگرمیاں اور آرٹ اسٹوڈیو۔","Binnenshuise sagte speel, kleuteraktiwiteite en ’n kunsateljee.","室内软体游乐、幼儿活动和艺术工作室。"],
["Indoor play, workshops and family restaurant.","ألعاب داخلية وورش عمل ومطعم عائلي.","Крытая игровая зона, мастер-классы и семейный ресторан.","Jeux en intérieur, ateliers et restaurant familial.","انڈور کھیل، ورکشاپس اور خاندانی ریستوران۔","Binnenshuise speel, werkswinkels en ’n gesinsrestaurant.","室内游乐、工作坊和家庭餐厅。"],
["Indoor play and celebrations.","ألعاب داخلية واحتفالات.","Крытая игровая зона и праздники.","Jeux en intérieur et fêtes.","انڈور کھیل اور تقریبات۔","Binnenshuise speel en vieringe.","室内游乐和庆祝活动。"],
["Imaginative play, creative crafts and café.","ألعاب تخيلية وأشغال يدوية إبداعية ومقهى.","Игры воображения, творческие поделки и кафе.","Jeux d’imagination, loisirs créatifs et café.","تخیلاتی کھیل، تخلیقی دستکاری اور کیفے۔","Verbeeldingspel, kreatiewe handwerk en ’n kafee.","想象力游戏、创意手工和咖啡馆。"],
["Indoor games and virtual reality attractions.","ألعاب داخلية وتجارب الواقع الافتراضي.","Крытые игры и аттракционы виртуальной реальности.","Jeux en intérieur et attractions de réalité virtuelle.","انڈور گیمز اور ورچوئل ریئلٹی کے تفریحی تجربات۔","Binnenshuise speletjies en virtuelerealiteit-attraksies.","室内游戏及虚拟现实体验。"],
["Indoor arcade rides and games.","ألعاب وركوبات ترفيهية إلكترونية داخلية.","Крытые игровые автоматы и аттракционы.","Attractions et jeux d’arcade en intérieur.","انڈور آرکیڈ رائیڈز اور گیمز۔","Binnenshuise arkaderitte en speletjies.","室内电玩游乐设施和游戏。"],
["Indoor play and trampoline activities.","ألعاب داخلية وأنشطة الترامبولين.","Крытая игровая зона и батуты.","Jeux en intérieur et activités sur trampoline.","انڈور کھیل اور ٹرامپولین سرگرمیاں۔","Binnenshuise speel en trampolienaktiwiteite.","室内游乐和蹦床活动。"],
["Freestyle trampoline and movement park.","حديقة ترامبولين وحركة حرة.","Парк батутов и свободного движения.","Parc de trampolines et de mouvements libres.","فری اسٹائل ٹرامپولین اور جسمانی سرگرمیوں کا پارک۔","Vryslagtrampolien- en bewegingspark.","自由式蹦床与运动公园。"],
["Two-level freestyle terrain park.","حديقة حركة حرة بمستويين.","Двухуровневый парк свободного движения.","Parc de terrain freestyle sur deux niveaux.","دو سطحوں والا فری اسٹائل پارک۔","Tweevlak-vryslagterreinpark.","双层自由式运动公园。"],
["Indoor freestyle and miniBOUNCE play.","ألعاب حركة حرة داخلية ومنطقة miniBOUNCE للصغار.","Крытая зона свободного движения и игры miniBOUNCE.","Activités freestyle en intérieur et jeux miniBOUNCE.","انڈور فری اسٹائل اور miniBOUNCE کھیل۔","Binnenshuise vryslag en miniBOUNCE-speel.","室内自由式运动及 miniBOUNCE 游乐。"],
["Trampolines and miniBOUNCE zone.","ترامبولين ومنطقة miniBOUNCE.","Батуты и зона miniBOUNCE.","Trampolines et espace miniBOUNCE.","ٹرامپولین اور miniBOUNCE زون۔","Trampoliens en miniBOUNCE-sone.","蹦床及 miniBOUNCE 区域。"],
["Indoor movement activities.","أنشطة حركية داخلية.","Крытые двигательные занятия.","Activités physiques en intérieur.","انڈور جسمانی سرگرمیاں۔","Binnenshuise bewegingsaktiwiteite.","室内运动活动。"],
["Children’s indoor play and birthday parties.","ألعاب داخلية للأطفال وحفلات أعياد الميلاد.","Крытые детские игры и дни рождения.","Jeux pour enfants en intérieur et fêtes d’anniversaire.","بچوں کے انڈور کھیل اور سالگرہ کی تقریبات۔","Binnenshuise kinderspeel en verjaarsdagpartytjies.","儿童室内游乐和生日派对。"],
["Family arcade and fun zone.","ألعاب إلكترونية ومنطقة ترفيه عائلية.","Семейные игровые автоматы и развлекательная зона.","Salle d’arcade et espace de loisirs familial.","خاندانی آرکیڈ اور تفریحی زون۔","Gesinsarkade en pretsone.","家庭电玩及娱乐区。"],
["Indoor marine life theme park.","مدينة ملاهٍ داخلية بطابع الحياة البحرية.","Крытый тематический парк морской жизни.","Parc à thème couvert consacré à la vie marine.","سمندری حیات کا انڈور تھیم پارک۔","Binnenshuise seelewetemapark.","室内海洋生物主题公园。"],
["Motorsport-inspired rides and attractions.","ألعاب وتجارب مستوحاة من رياضة السيارات.","Аттракционы, вдохновлённые автоспортом.","Attractions inspirées du sport automobile.","موٹر اسپورٹس سے متاثر رائیڈز اور تفریحی سرگرمیاں۔","Ritte en attraksies geïnspireer deur motorsport.","以赛车运动为灵感的游乐设施。"],
["Indoor themed rides and character experiences.","ألعاب داخلية ذات طابع خاص وتجارب مع الشخصيات.","Крытые тематические аттракционы и встречи с персонажами.","Attractions thématiques couvertes et expériences avec des personnages.","انڈور تھیم والی رائیڈز اور کرداروں سے متعلق تجربات۔","Binnenshuise temaritte en karakterervarings.","室内主题游乐设施及角色互动体验。"],
["Water slides and family splash attractions.","منزلقات مائية وألعاب مائية للعائلة.","Водные горки и семейные водные аттракционы.","Toboggans aquatiques et attractions d’eau familiales.","واٹر سلائیڈز اور خاندانی آبی تفریح۔","Waterglybane en gesinsspatattraksies.","水滑梯和家庭戏水设施。"],
["Film-inspired rides and experiences.","ألعاب وتجارب مستوحاة من الأفلام.","Аттракционы и развлечения по мотивам фильмов.","Attractions et expériences inspirées du cinéma.","فلموں سے متاثر رائیڈز اور تجربات۔","Filmgeïnspireerde ritte en ervarings.","电影主题游乐设施和体验。"],
["LEGO-themed attractions.","ألعاب ترفيهية بطابع ليغو.","Аттракционы в стиле LEGO.","Attractions sur le thème LEGO.","لیگو تھیم کی تفریحی سرگرمیاں۔","LEGO-temaattraksies.","乐高主题游乐设施。"],
["Family water play.","ألعاب مائية للعائلة.","Семейные водные игры.","Jeux aquatiques en famille.","خاندانی آبی کھیل۔","Gesinswaterspeel.","家庭戏水游乐。"],
["Football-themed rides and activities.","ألعاب وأنشطة بطابع كرة القدم.","Аттракционы и занятия на футбольную тему.","Attractions et activités sur le thème du football.","فٹ بال تھیم والی رائیڈز اور سرگرمیاں۔","Sokkertema-ritte en aktiwiteite.","足球主题游乐设施和活动。"],
["Role-play city and educational experiences.","مدينة لتقمص الأدوار وتجارب تعليمية.","Город ролевых игр и образовательные занятия.","Ville de jeux de rôle et expériences éducatives.","کردار نبھانے کا شہر اور تعلیمی تجربات۔","Rolspelstad en opvoedkundige ervarings.","角色扮演城市及教育体验。"],
["Indoor inflatable adventure park.","حديقة مغامرات داخلية بألعاب قابلة للنفخ.","Крытый парк надувных аттракционов.","Parc d’aventure gonflable couvert.","انڈور ہوا بھرے کھیلوں کا ایڈونچر پارک۔","Binnenshuise opblaasbare avontuurpark.","室内充气冒险乐园。"],
["Inflatable play park and family café.","حديقة ألعاب قابلة للنفخ ومقهى عائلي.","Парк надувных игр и семейное кафе.","Parc de jeux gonflables et café familial.","ہوا بھرے کھیلوں کا پارک اور خاندانی کیفے۔","Opblaasbare speelpark en gesinskafee.","充气游乐园和家庭咖啡馆。"],
["Family café overlooking the indoor play park.","مقهى عائلي بإطلالة على حديقة الألعاب الداخلية.","Семейное кафе с видом на крытый игровой парк.","Café familial donnant sur le parc de jeux couvert.","انڈور کھیلوں کے پارک کو دیکھنے والا خاندانی کیفے۔","Gesinskafee met uitsig oor die binnenshuise speelpark.","俯瞰室内游乐园的家庭咖啡馆。"],
["Café within the children’s museum.","مقهى داخل متحف الأطفال.","Кафе в детском музее.","Café au sein du musée pour enfants.","بچوں کے میوزیم کے اندر کیفے۔","Kafee binne die kindermuseum.","儿童博物馆内的咖啡馆。"],
["Café at the children’s play venue.","مقهى في مكان ألعاب الأطفال.","Кафе в детском игровом центре.","Café dans le lieu de jeux pour enfants.","بچوں کے کھیلوں کے مقام پر کیفے۔","Kafee by die kinderspeelplek.","儿童游乐场内的咖啡馆。"],
["Indoor play at Dubai Parks and Resorts.","ألعاب داخلية في دبي باركس آند ريزورتس.","Крытая игровая зона в Dubai Parks and Resorts.","Jeux en intérieur à Dubai Parks and Resorts.","دبئی پارکس اینڈ ریزورٹس میں انڈور کھیل۔","Binnenshuise speel by Dubai Parks and Resorts.","迪拜乐园及度假村的室内游乐。"],
["Photo {current} of {total}","الصورة {current} من {total}","Фото {current} из {total}","Photo {current} sur {total}","تصویر {current} از {total}","Foto {current} van {total}","第 {current} 张，共 {total} 张"],
["{min}–{max} years","من {min} إلى {max} سنة","{min}–{max} лет","{min}–{max} ans","{min} سے {max} سال","{min}–{max} jaar","{min}–{max} 岁"],
["Downtown Dubai","وسط مدينة دبي","Даунтаун Дубай","Downtown Dubaï","ڈاؤن ٹاؤن دبئی","Downtown Dubai","迪拜市中心"],
["Social and support","التواصل والدعم","Соцсети и поддержка","Réseaux sociaux et assistance","سوشل میڈیا اور معاونت","Sosiaal en ondersteuning","社交媒体与支持"],
["Email support","الدعم عبر البريد الإلكتروني","Поддержка по электронной почте","Assistance par e-mail","ای میل معاونت","E-posondersteuning","邮件支持"],
["Contact the venue for opening hours","تواصل مع المكان لمعرفة ساعات العمل","Уточните часы работы у заведения","Contactez le lieu pour connaître les horaires","اوقات کار کے لیے مقام سے رابطہ کریں","Kontak die plek vir openingstye","请联系场所确认营业时间"],
["See the venue’s age policy","راجع سياسة العمر الخاصة بالمكان","Уточните возрастные ограничения заведения","Consultez les conditions d’âge du lieu","مقام کی عمر سے متعلق پالیسی دیکھیں","Sien die plek se ouderdomsbeleid","请查看场所年龄规定"],
["Download on the","حمّل من","Загрузить в","Télécharger dans l’","ڈاؤن لوڈ کریں","Laai af op die","下载于"],
["Coming soon to the","قريباً على","Скоро в","Bientôt dans l’","جلد دستیاب ہوگا","Binnekort op die","即将上线"],
["GET IT ON","حمّل من","Скачать в","Disponible sur","حاصل کریں","Kry dit op","下载于"],
["Coming soon to","قريباً على","Скоро в","Bientôt sur","جلد دستیاب ہوگا","Binnekort op","即将上线"],
["App Store release pending","إطلاق آب ستور قريباً","Релиз в App Store ожидается","Sortie App Store en attente","App Store ریلیز زیر التوا ہے","App Store-vrystelling hangende","App Store 尚未发布"],
["Google Play release pending","إطلاق غوغل بلاي قريباً","Релиз в Google Play ожидается","Sortie Google Play en attente","Google Play ریلیز زیر التوا ہے","Google Play-vrystelling hangende","Google Play 尚未发布"],
["Share feedback with our team","شارك ملاحظاتك مع فريقنا","Поделитесь отзывом с нашей командой","Partagez vos commentaires avec notre équipe","اپنی رائے ہماری ٹیم کو بتائیں","Deel terugvoer met ons span","向我们的团队分享反馈"],
["SpoteraDeals app and community","تطبيق ومجتمع سبوتيرا ديلز","Приложение и сообщество SpoteraDeals","Application et communauté SpoteraDeals","SpoteraDeals ایپ اور کمیونٹی","SpoteraDeals-toep en gemeenskap","SpoteraDeals 应用和社区"],
["Explore SpoteraDeals","استكشف سبوتيرا ديلز","Откройте для себя SpoteraDeals","Découvrez SpoteraDeals","SpoteraDeals دریافت کریں","Verken SpoteraDeals","探索 SpoteraDeals"],
["Discover more. Enjoy more.","اكتشف المزيد واستمتع أكثر.","Откройте больше. Наслаждайтесь больше.","Découvrez plus. Profitez davantage.","مزید دریافت کریں، مزید لطف اٹھائیں۔","Ontdek meer. Geniet meer.","探索更多，享受更多。"],
["Family experiences, local offers and great days out — all in one place.","تجارب عائلية وعروض محلية ونزهات رائعة — في مكان واحد.","Семейные впечатления, местные предложения и отличный отдых — в одном месте.","Expériences en famille, offres locales et belles sorties — au même endroit.","خاندانی تجربات، مقامی آفرز اور خوشگوار سیر — سب ایک جگہ۔","Gesinservarings, plaaslike aanbiedinge en heerlike uitstappies — alles op een plek.","家庭体验、本地优惠和精彩出游，尽在一处。"],
["Family adventure","مغامرة عائلية","Семейное приключение","Aventure familiale","خاندانی مہم جوئی","Gesinsavontuur","家庭冒险"],
["Children’s ages","أعمار الأطفال","Возраст детей","Âge des enfants","بچوں کی عمریں","Kinders se ouderdomme","儿童年龄"],
["Add an age","أضف عمراً","Добавить возраст","Ajouter un âge","عمر شامل کریں","Voeg ’n ouderdom by","添加年龄"],
["Under 1 year","أقل من سنة","До 1 года","Moins de 1 an","ایک سال سے کم","Jonger as 1 jaar","未满 1 岁"],
["Remove age {age}","أزل العمر {age}","Удалить возраст {age}","Retirer l’âge {age}","عمر {age} ہٹائیں","Verwyder ouderdom {age}","移除年龄 {age}"],
["Offers must match every selected age.","تطابق العروض جميع الأعمار المحددة.","Предложения подходят для всех выбранных возрастов.","Les offres conviennent à tous les âges sélectionnés.","آفرز تمام منتخب عمروں کے لیے موزوں ہوں گی۔","Aanbiedinge moet by elke gekose ouderdom pas.","优惠须适合所有已选年龄。"],
["Ticket rules","شروط التذكرة","Условия билета","Conditions du billet","ٹکٹ کی شرائط","Kaartjievoorwaardes","门票规则"],
["Find your next UAE outing","اكتشف وجهتك القادمة في الإمارات","Найдите идею для отдыха в ОАЭ","Trouvez votre prochaine sortie aux Émirats","متحدہ عرب امارات میں اپنی اگلی سیر تلاش کریں","Vind jou volgende uitstappie in die VAE","探索下一站阿联酋好去处"],
["Explore dining, attractions and days out for couples, friends and families.","اكتشف المطاعم والمعالم والنزهات للأزواج والأصدقاء والعائلات.","Рестораны, достопримечательности и отдых для пар, друзей и семей.","Découvrez des restaurants, des attractions et des sorties en couple, entre amis ou en famille.","جوڑوں، دوستوں اور خاندانوں کے لیے کھانے، سیر و تفریح اور گھومنے پھرنے کے مواقع دریافت کریں۔","Ontdek eetplekke, besienswaardighede en uitstappies vir paartjies, vriende en gesinne.","探索适合情侣、朋友和家庭的美食、景点和出游体验。"],
] as const;
export const customerLanguages=['en','ar','ru','fr','ur','af','zh'] as const;
export const customerCopy=Object.fromEntries(customerRows.map(row=>[row[0],Object.fromEntries(customerLanguages.map((code,i)=>[code,row[i]]))])) as Record<string,Record<Language,string>>;
const normalizedCopy=new Map(Object.entries({...literalUi,...discoveryTranslations,...customerCopy}).map(([key,value])=>[key.trim().replace(/\s+/g,' ').toLocaleLowerCase('en').replace(/[.!?…]+$/u,''),value]));
export function customerText(value:string,language:Language):string {if(language==='en')return value;return customerCopy[value]?.[language]||discoveryTranslations[value]?.[language]||literalUi[value]?.[language]||normalizedCopy.get(value.trim().replace(/\s+/g,' ').toLocaleLowerCase('en').replace(/[.!?…]+$/u,''))?.[language]||value;}
const locale:Partial<Record<Language,string>>={en:'en-AE',ar:'ar-AE-u-nu-arab',ru:'ru-RU',fr:'fr-FR',ur:'ur-PK',af:'af-ZA',zh:'zh-CN'};
export const localizedNumber=(n:number,language:Language)=>new Intl.NumberFormat(locale[language]||'en-AE',{maximumFractionDigits:2}).format(n);
export function localizedAED(n:number,language:Language){return new Intl.NumberFormat(locale[language]||'en-AE',{style:'currency',currency:'AED',currencyDisplay:language==='ar'||language==='ur'||language==='zh'?'name':'code',minimumFractionDigits:0,maximumFractionDigits:2}).format(n);}
export function localizedDate(value:string,language:Language){const time=Date.parse(value+'T12:00:00Z');return Number.isFinite(time)?new Intl.DateTimeFormat(locale[language]||'en-AE',{dateStyle:'medium',timeZone:'Asia/Dubai'}).format(time):value;}

export function localizedPhotoLabel(current:number,total:number,language:Language){return customerText('Photo {current} of {total}',language).replace('{current}',localizedNumber(current,language)).replace('{total}',localizedNumber(total,language));}
export function localizedAgeLabel(value:string,language:Language){
 if(language==='en')return value;
 const match=value.match(/^\s*(\d+)\s*[-–]\s*(\d+)\s*(?:years?|yrs?)\s*$/i);
 return match?customerText('{min}–{max} years',language).replace('{min}',localizedNumber(Number(match[1]),language)).replace('{max}',localizedNumber(Number(match[2]),language)):customerText(value,language);
}
export function localizedOpeningHours(value:string,language:Language){
 if(language==='en')return value;
 const exact=customerText(value,language);if(exact!==value)return exact;
 const days=['sun','mon','tue','wed','thu','fri','sat'];
 // Use UTC for reference dates: venue times are displayed as written, not converted to a different timezone.
 return value.replace(/\b(Sun|Mon|Tue|Wed|Thu|Fri|Sat)\b/gi,day=>new Intl.DateTimeFormat(locale[language],{weekday:'short',timeZone:'UTC'}).format(new Date(Date.UTC(2024,0,7+days.indexOf(day.toLowerCase())))))
 .replace(/\b(\d{1,2}):(\d{2})\s*(AM|PM)\b/gi,(_,h,m,period)=>{
  const hour=Number(h);if(hour<1||hour>12||Number(m)>59)return _;
  return new Intl.DateTimeFormat(locale[language],{hour:'numeric',minute:'2-digit',timeZone:'UTC'}).format(new Date(Date.UTC(2024,0,7,hour%12+(period.toUpperCase()==='PM'?12:0),Number(m))));
 });
}
