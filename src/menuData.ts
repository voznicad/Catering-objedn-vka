export interface MenuItem {
  id: string;
  name: string;
  allergens?: string;
  category: string;
}

export const MENU_DATA: MenuItem[] = [
  // HLAVNÍ JÍDLA
  { id: 'hj1', name: 'Svatební polévka s knedlíčky a nudlemi', allergens: '1,3,9', category: 'HLAVNÍ JÍDLA' },
  { id: 'hj2', name: 'Svíčková na smetaně, kynutý knedlík, brusinková obloha', allergens: '1,7,9,10', category: 'HLAVNÍ JÍDLA' },
  { id: 'hj3', name: 'Vepřový a kuřecí řízek, bramborový salát nebo brambor', allergens: '1,3,7,9', category: 'HLAVNÍ JÍDLA' },
  { id: 'hj4', name: 'Kuřecí steak se šunkou a sýrem a vepřový steak s nivou a čabajkou', allergens: '7', category: 'HLAVNÍ JÍDLA' },
  { id: 'hj5', name: 'Kuřecí a vepřové miňonky v marinádě zázvoru, kari, česneku a vína', allergens: '3', category: 'HLAVNÍ JÍDLA' },
  { id: 'hj6', name: 'Vepřová panenka plněná sušenýma rajčaty a tyrolským špekem', category: 'HLAVNÍ JÍDLA' },
  { id: 'hj7', name: 'Hovězí, vepřový, srnčí nebo jelení guláš nebo ragů, knedlík, pečivo', allergens: '1,3,7', category: 'HLAVNÍ JÍDLA' },
  { id: 'hj8', name: 'Vepřová krkovička pečená, zelí, knedlík', allergens: '1,3,7', category: 'HLAVNÍ JÍDLA' },
  { id: 'hj9', name: 'Kuřecí a vepřový závitek plněný šunkou a sýrem', allergens: '7', category: 'HLAVNÍ JÍDLA' },
  { id: 'hj10', name: 'Kuřecí závitek plněný šalvějí a tyrolským špekem', category: 'HLAVNÍ JÍDLA' },
  { id: 'hj11', name: 'Vepřový závitek s marinovanou švestkou a anglickou slaninou', category: 'HLAVNÍ JÍDLA' },
  { id: 'hj12', name: 'Kuřecí nebo vepřová kapsa plněná šunkou, sýrem a žampiony', allergens: '7', category: 'HLAVNÍ JÍDLA' },

  // TEPLÝ RAUT
  { id: 'tr1', name: 'Vepřové + Kuřecí miniřízečky (můžou být i telecí)', allergens: '1,3,7', category: 'TEPLÝ RAUT' },
  { id: 'tr2', name: 'Vepřové + Kuřecí miniondrášky', allergens: '1,3,7', category: 'TEPLÝ RAUT' },
  { id: 'tr3', name: 'Telecí medailonky v hříbkové-petrželkové omáčce', allergens: '1,7', category: 'TEPLÝ RAUT' },
  { id: 'tr4', name: 'Kuřecí stehýnka s gyros kořením nebo medovou krustou', category: 'TEPLÝ RAUT' },
  { id: 'tr5', name: 'Parmazánovo-sezamové kuřecí nugetky', allergens: '11', category: 'TEPLÝ RAUT' },
  { id: 'tr6', name: 'Křidélka v pivním těstíčku s nivou', allergens: '1,3,10', category: 'TEPLÝ RAUT' },
  { id: 'tr7', name: 'Pikantní majonézová křidélka', allergens: '3,7,10', category: 'TEPLÝ RAUT' },
  { id: 'tr8', name: 'Kuřecí prsa na medu a chilli', allergens: '1,3', category: 'TEPLÝ RAUT' },
  { id: 'tr9', name: 'Vepřový flamendr nebo katův šleh', allergens: '1', category: 'TEPLÝ RAUT' },
  { id: 'tr10', name: 'Pečená žebra na pivě', allergens: '10', category: 'TEPLÝ RAUT' },
  { id: 'tr11', name: 'Pomalu pečená krkovička na slanině, zázvoru a černém pivu', allergens: '10', category: 'TEPLÝ RAUT' },
  { id: 'tr12', name: 'Pečené vepřové koleno nebo šunkové koleno', category: 'TEPLÝ RAUT' },
  { id: 'tr13', name: 'Hovězí, vepřový, srnčí nebo jelení guláš nebo ragů', allergens: '1', category: 'TEPLÝ RAUT' },
  { id: 'tr14', name: 'Restované nudličky z flank steaku s ústřicovou omáčkou a čerstvou zeleninou', allergens: '1', category: 'TEPLÝ RAUT' },
  { id: 'tr15', name: 'Hovězí stroganoff z vyzrálého roštěnce', allergens: '1,7', category: 'TEPLÝ RAUT' },
  { id: 'tr16', name: 'Hovězí stroganoff z roštěnce ala Silvia', allergens: '1,7', category: 'TEPLÝ RAUT' },
  { id: 'tr17', name: 'Vepřové nebo kuřecí minizávitky s hříbkovou omáčkou', allergens: '1,7', category: 'TEPLÝ RAUT' },
  { id: 'tr18', name: 'Steaky z lososa s baby rajčátky, bazalkou a bílým vínem', allergens: '4', category: 'TEPLÝ RAUT' },
  { id: 'tr19', name: 'Steaky z lososa se smetanovým sosem', allergens: '4,7', category: 'TEPLÝ RAUT' },
  { id: 'tr20', name: 'Candát s opečenými liškami a smetanovým přelivem', allergens: '4,7', category: 'TEPLÝ RAUT' },
  { id: 'tr21', name: 'Kachní prsa s glazovanými cibulkami, červeným vínem a žampiony', allergens: '1', category: 'TEPLÝ RAUT' },
  { id: 'tr22', name: 'Kachní játra v anglické slanině', category: 'TEPLÝ RAUT' },
  { id: 'tr23', name: 'Špalíčky z vepřové panenky na zeleném pepři s přírodní šťávou', allergens: '1', category: 'TEPLÝ RAUT' },
  { id: 'tr24', name: 'Marinovaná panenka s omáčkou z červeného pesta', allergens: '1,7,10', category: 'TEPLÝ RAUT' },
  { id: 'tr25', name: 'Šneky z vepřové panenky na jehle', allergens: '1', category: 'TEPLÝ RAUT' },
  { id: 'tr26', name: 'Minišpízky z kuřecího a vepřového masa, cibule, papriky', category: 'TEPLÝ RAUT' },
  { id: 'tr27', name: 'Vepřové a kuřecí medailonky v mozzarellovém kabátku', allergens: '1,7,10', category: 'TEPLÝ RAUT' },
  { id: 'tr28', name: 'Mexická pánev (veganské jídlo)', category: 'TEPLÝ RAUT' },

  // PŘÍLOHY
  { id: 'p1', name: 'Vídeňské brambory se smetanou a restovanou cibulkou', allergens: '7', category: 'PŘÍLOHY' },
  { id: 'p2', name: 'Opékané brambory', category: 'PŘÍLOHY' },
  { id: 'p3', name: 'Lahůdkové brambory s petrželkou a máslem', allergens: '7', category: 'PŘÍLOHY' },
  { id: 'p4', name: 'Bramboráčky', allergens: '1,3,7', category: 'PŘÍLOHY' },
  { id: 'p5', name: 'Zeleninové rosti', allergens: '1,3,9', category: 'PŘÍLOHY' },
  { id: 'p6', name: 'Jasmínová rýže', category: 'PŘÍLOHY' },
  { id: 'p7', name: 'VIP zelenina s bylinkovým máslem', allergens: '7', category: 'PŘÍLOHY' },
  { id: 'p8', name: 'Pečivo: banketky, celozrnné pečivo, chléb, minirohlíčky', allergens: '1,3,7', category: 'PŘÍLOHY' },

  // STUDENÝ RAUT
  { id: 'sr1', name: 'Nářezová mísa', allergens: '1', category: 'STUDENÝ RAUT' },
  { id: 'sr2', name: 'Sýrové plato na dřevěném prkénku', allergens: '7,8', category: 'STUDENÝ RAUT' },
  { id: 'sr3', name: 'Kuřecí roláda', allergens: '3,7', category: 'STUDENÝ RAUT' },
  { id: 'sr4', name: 'Vepřová roláda', allergens: '3,7', category: 'STUDENÝ RAUT' },
  { id: 'sr5', name: 'Tatarský biftek + topinky + česnek do misky', allergens: '1,3,7,10', category: 'STUDENÝ RAUT' },
  { id: 'sr6', name: 'Tatarák z lososa + opečená bagetka', allergens: '1,10', category: 'STUDENÝ RAUT' },
  { id: 'sr7', name: 'Masové předkrmy', allergens: '1', category: 'STUDENÝ RAUT' },
  { id: 'sr8', name: 'Sýrové předkrmy', allergens: '7', category: 'STUDENÝ RAUT' },
  { id: 'sr9', name: 'Drůbeží játra zabalená v anglické slanině', category: 'STUDENÝ RAUT' },
  { id: 'sr10', name: 'Plněné žampiony mozzarellou s anglickou slaninou', allergens: '7', category: 'STUDENÝ RAUT' },

  // SALÁTY
  { id: 's1', name: 'Těstovinový s grilovacím kuřecím masem', allergens: '1,3', category: 'SALÁTY' },
  { id: 's2', name: 'Cikánský salát z vepřového masa, paprikou a pikantní majonézou', allergens: '3', category: 'SALÁTY' },
  { id: 's3', name: 'Salát Havai s kuřecím masem', allergens: '3,10', category: 'SALÁTY' },
  { id: 's4', name: 'Bramborový salát s majonézou nebo bez', allergens: '3,9,10', category: 'SALÁTY' },
  { id: 's5', name: 'Řecký salát s olivami a balkánským sýrem', allergens: '7', category: 'SALÁTY' },
  { id: 's6', name: 'Šopský salát s nivou', allergens: '7', category: 'SALÁTY' },
  { id: 's7', name: 'Čínský salát s kukuřicí', category: 'SALÁTY' },
  { id: 's8', name: 'Ledový salát s čerstvou zeleninou, balsamico, olivový olej', category: 'SALÁTY' },
  { id: 's9', name: 'Salát Coleslaw', allergens: '9', category: 'SALÁTY' },
  { id: 's10', name: 'Květákový salát skládaný s anglickou slaninou', allergens: '3,7,10', category: 'SALÁTY' },
  { id: 's11', name: 'Kuřecí Caesar salát s opečenou houskou a parmazánem', allergens: '1,3,7,10', category: 'SALÁTY' },
  { id: 's12', name: 'Čerstvý celerový salát se šunkou', allergens: '7,9,10', category: 'SALÁTY' }
];

export const CATEGORIES = Array.from(new Set(MENU_DATA.map(item => item.category)));
