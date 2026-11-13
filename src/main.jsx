import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Brain, Users, School, KeyRound, Puzzle, Trophy, ChartNoAxesCombined,
  LogOut, Plus, Search, Sparkles, Target, Clock3, CheckCircle2,
  LockKeyhole, ChevronRight, Shapes, Calculator, Route, ScanEye,
  Lightbulb, Grid3X3, WandSparkles, ShieldCheck, Trash2, X, Star
} from "lucide-react";
import "./style.css";
import NumbersMystery from "./NumbersMystery.jsx";
import CrystalQuest from "./CrystalQuest.jsx";
import PuzzleStudio,{STUDIO_IDS} from "./PuzzleStudio.jsx";

const STORE = "zk-mvp-v1";
const CLASS_OPTIONS = ["1/A","1/B","2/A","2/B","3/A","3/B","4/A","4/B","5/A","5/B","6/A","6/B","7/A","7/B","8/A","8/B"];
const classIdFor = name => "class-" + String(name||"5/A").replace("/","").toLowerCase();
const makeClasses = () => CLASS_OPTIONS.map(name=>({id:classIdFor(name),name,year:"2026-2027"}));
const categories = [
  { id:"logic", name:"Mantık Laboratuvarı", icon:Brain, color:"violet", desc:"Örüntüler, çıkarım ve mantıksal ilişkiler" },
  { id:"numbers", name:"Sayıların Gizemi", icon:Calculator, color:"blue", desc:"Sayı dizileri ve matematiksel şifreler" },
  { id:"strategy", name:"Strateji Üssü", icon:Route, color:"orange", desc:"Planlama, hamle ve yol bulma" },
  { id:"codes", name:"Şifre Kırıcı", icon:KeyRound, color:"green", desc:"Gizli mesajlar ve kod çözme" },
  { id:"spatial", name:"Uzamsal Zekâ", icon:Grid3X3, color:"pink", desc:"Küp, döndürme ve uzamsal düşünme" },
  { id:"attention", name:"Dikkat Dedektifi", icon:ScanEye, color:"yellow", desc:"Görsel dikkat ve hafıza" },
  { id:"problems", name:"Problem Avcısı", icon:Lightbulb, color:"cyan", desc:"Çok adımlı akıl yürütme" },
  { id:"arena", name:"Strateji Arenası", icon:Target, color:"red", desc:"Karar verme ve stratejik hamleler" },
  { id:"shapes", name:"Şekil Dedektifi", icon:Shapes, color:"purple", desc:"Geometri, tangram ve şekil ilişkileri" }
];

const puzzles = [
  {
    "id": "logic-1",
    "cat": "logic",
    "level": 1,
    "type": "choice",
    "q": "Sayı ve şekil dizisinde sıradaki şekil hangisi?  ● ▲ ● ▲ ● ?",
    "opts": [
      "●",
      "▲",
      "■",
      "◆"
    ],
    "a": 1,
    "why": "Daire ve üçgen sırayla tekrar ediyor; sıradaki şekil üçgendir."
  },
  {
    "id": "logic-2",
    "cat": "logic",
    "level": 2,
    "type": "choice",
    "q": "Bütün LOR'lar MİK'tir. Hangisi kesinlikle doğrudur?",
    "opts": [
      "Bütün MİK'ler LOR'ddur",
      "Bütün LOR'lar MİK'tir",
      "Hiçbir LOR MİK değildir",
      "Bazı LOR'lar TAR'dır"
    ],
    "a": 1,
    "why": "Bu bilgi doğrudan ilk cümlede verilmiştir."
  },
  {
    "id": "logic-3",
    "cat": "logic",
    "level": 3,
    "type": "choice",
    "q": "Bir yarışta Ece, Mert'in önünde; Mert de Can'ın önündedir. En önde kim vardır?",
    "opts": [
      "Can",
      "Mert",
      "Ece",
      "Bilinemez"
    ],
    "a": 2,
    "why": "Sıralama Ece, Mert, Can şeklindedir."
  },
  {
    "id": "logic-4",
    "cat": "logic",
    "level": 4,
    "type": "choice",
    "q": "Bugün salıysa 10 gün sonra hangi gündür?",
    "opts": [
      "Perşembe",
      "Cuma",
      "Cumartesi",
      "Pazar"
    ],
    "a": 1,
    "why": "7 gün sonra yine salıdır. 3 gün daha ekleyince cuma olur."
  },
  {
    "id": "logic-5",
    "cat": "logic",
    "level": 5,
    "type": "choice",
    "q": "Bir kutuda kırmızı, mavi ve sarı toplar var. Gözün kapalıyken kesinlikle aynı renkten iki top almak için en az kaç top çekmelisin?",
    "opts": [
      "2",
      "3",
      "4",
      "5"
    ],
    "a": 2,
    "why": "İlk üç top farklı renklerde olabilir. Dördüncü top mutlaka bu renklerden biriyle eşleşir."
  },
  {
    "id": "numbers-1",
    "cat": "numbers",
    "level": 1,
    "type": "choice",
    "q": "3 · 8 · 15 · 24 · ? dizisinde sıradaki sayı kaçtır?",
    "opts": [
      "32",
      "35",
      "36",
      "40"
    ],
    "a": 1,
    "why": "Farklar 5, 7, 9 ve 11'dir. 24 + 11 = 35."
  },
  {
    "id": "numbers-2",
    "cat": "numbers",
    "level": 2,
    "type": "choice",
    "q": "Bir sayının 3 katının 4 fazlası 25'tir. Sayı kaçtır?",
    "opts": [
      "6",
      "7",
      "8",
      "9"
    ],
    "a": 1,
    "why": "3x + 4 = 25, buradan x = 7."
  },
  {
    "id": "numbers-3",
    "cat": "numbers",
    "level": 3,
    "type": "choice",
    "q": "2, 6, 18, 54, ? dizisinde sıradaki sayı kaçtır?",
    "opts": [
      "108",
      "126",
      "162",
      "216"
    ],
    "a": 2,
    "why": "Her sayı 3 ile çarpılıyor. 54 × 3 = 162."
  },
  {
    "id": "numbers-4",
    "cat": "numbers",
    "level": 4,
    "type": "choice",
    "q": "Bir defter 18 TL. 4 defter alan biri 100 TL verirse kaç TL para üstü alır?",
    "opts": [
      "18",
      "28",
      "32",
      "38"
    ],
    "a": 1,
    "why": "4 × 18 = 72 TL. 100 - 72 = 28 TL."
  },
  {
    "id": "numbers-5",
    "cat": "numbers",
    "level": 5,
    "type": "choice",
    "q": "Bir sayının yarısının 6 fazlası 20 ise sayı kaçtır?",
    "opts": [
      "24",
      "26",
      "28",
      "32"
    ],
    "a": 3,
    "why": "x/2 + 6 = 20. x/2 = 14, x = 28."
  },
  {
    "id": "strategy-1",
    "cat": "strategy",
    "level": 1,
    "type": "choice",
    "q": "Kuzeye 2, doğuya 3, güneye 2 adım gidersen başlangıca göre neredesin?",
    "opts": [
      "2 adım kuzey",
      "3 adım doğu",
      "2 adım güney",
      "Başlangıç noktası"
    ],
    "a": 1,
    "why": "Kuzey ve güney hareketleri birbirini götürür. 3 adım doğudasın."
  },
  {
    "id": "strategy-2",
    "cat": "strategy",
    "level": 2,
    "type": "choice",
    "q": "Bir labirentte çıkışa ulaşmak için her kavşakta sağa dönüyorsun. İlk üç dönüşün yönü nedir?",
    "opts": [
      "Sağ, sağ, sağ",
      "Sağ, sol, sağ",
      "Sol, sağ, sol",
      "Sol, sol, sağ"
    ],
    "a": 0,
    "why": "Kural her kavşakta sağa dönmektir."
  },
  {
    "id": "strategy-3",
    "cat": "strategy",
    "level": 3,
    "type": "choice",
    "q": "Bir robot 5 kare ileri, 2 kare geri, sonra 4 kare ileri gidiyor. Başlangıçtan kaç kare uzaktadır?",
    "opts": [
      "5",
      "6",
      "7",
      "11"
    ],
    "a": 2,
    "why": "5 - 2 + 4 = 7 kare."
  },
  {
    "id": "strategy-4",
    "cat": "strategy",
    "level": 4,
    "type": "choice",
    "q": "Bir hazine haritasında önce 3 doğu, 2 kuzey, 3 batı adımı var. Başlangıca göre konumun nedir?",
    "opts": [
      "2 kuzey",
      "2 güney",
      "3 doğu",
      "Başlangıç"
    ],
    "a": 0,
    "why": "Doğu ve batı hareketleri birbirini götürür; 2 adım kuzeyde kalırsın."
  },
  {
    "id": "strategy-5",
    "cat": "strategy",
    "level": 5,
    "type": "choice",
    "q": "Bir işi 3 kişi 6 saatte bitiriyor. Aynı hızla çalışan 6 kişi işi kaç saatte bitirir?",
    "opts": [
      "2",
      "3",
      "6",
      "12"
    ],
    "a": 1,
    "why": "Kişi sayısı iki katına çıkarsa süre yarıya iner: 3 saat."
  },
  {
    "id": "codes-1",
    "cat": "codes",
    "level": 1,
    "type": "choice",
    "q": "Türk alfabesinde her harfi bir sonraki harfe kaydırırsak KEDİ nasıl yazılır?",
    "opts": [
      "LFEJ",
      "LFĞJ",
      "JDCİ",
      "MĞFK"
    ],
    "a": 0,
    "why": "K→L, E→F, D→E, İ→J. Sonuç LFEJ."
  },
  {
    "id": "codes-2",
    "cat": "codes",
    "level": 2,
    "type": "choice",
    "q": "A=1, B=2, C=3 ... kuralına göre 3-1-4 hangi kelimeyi verir?",
    "opts": [
      "BAD",
      "CAD",
      "DAC",
      "ABC"
    ],
    "a": 1,
    "why": "3=C, 1=A, 4=D. Kod CAD olur."
  },
  {
    "id": "codes-3",
    "cat": "codes",
    "level": 3,
    "type": "choice",
    "q": "Bir mesajda her harf 2 harf ileri kaydırılmış. D harfinin asıl hâli nedir?",
    "opts": [
      "A",
      "B",
      "C",
      "E"
    ],
    "a": 2,
    "why": "D'den iki harf geri gidince B değil, alfabede C? Türk alfabesi sıralamasında D'nin iki önceki harfi B'dir."
  },
  {
    "id": "codes-4",
    "cat": "codes",
    "level": 4,
    "type": "choice",
    "q": "Bir şifre 2, 4, 6, 8 şeklinde ilerliyor. Sıradaki sayı hangisidir?",
    "opts": [
      "9",
      "10",
      "11",
      "12"
    ],
    "a": 1,
    "why": "Dizi ikişer artıyor; sıradaki sayı 10'dur."
  },
  {
    "id": "codes-5",
    "cat": "codes",
    "level": 5,
    "type": "choice",
    "q": "TERS kelimesinin harfleri tersten yazılırsa ne olur?",
    "opts": [
      "SRET",
      "TRES",
      "SERT",
      "REST"
    ],
    "a": 0,
    "why": "Harfleri sondan başa okursak SRET olur."
  },
  {
    "id": "spatial-1",
    "cat": "spatial",
    "level": 1,
    "type": "choice",
    "q": "Bir küpün kaç yüzü vardır?",
    "opts": [
      "4",
      "6",
      "8",
      "12"
    ],
    "a": 1,
    "why": "Küpün 6 kare yüzü vardır."
  },
  {
    "id": "spatial-2",
    "cat": "spatial",
    "level": 2,
    "type": "choice",
    "q": "Bir küpün kaç ayrıtı vardır?",
    "opts": [
      "8",
      "10",
      "12",
      "14"
    ],
    "a": 2,
    "why": "Küpün toplam 12 ayrıtı bulunur."
  },
  {
    "id": "spatial-3",
    "cat": "spatial",
    "level": 3,
    "type": "choice",
    "q": "Bir kare bir köşegeni boyunca kesilirse kaç üçgen oluşur?",
    "opts": [
      "1",
      "2",
      "3",
      "4"
    ],
    "a": 1,
    "why": "Köşegen kareyi iki üçgene ayırır."
  },
  {
    "id": "spatial-4",
    "cat": "spatial",
    "level": 4,
    "type": "choice",
    "q": "Bir dikdörtgenin 90 derece döndürülmesi hangi şekli oluşturur?",
    "opts": [
      "Şekli değişmez, yalnızca yönü değişir",
      "Üçgen",
      "Kare",
      "Daire"
    ],
    "a": 0,
    "why": "Döndürme şeklin kenarlarını ve açılarını değiştirmez."
  },
  {
    "id": "spatial-5",
    "cat": "spatial",
    "level": 5,
    "type": "choice",
    "q": "Bir küpün karşılıklı yüzleri birbirine göre nasıldır?",
    "opts": [
      "Komşudur",
      "Birbirine paraleldir",
      "Birleşiktir",
      "Eğridir"
    ],
    "a": 1,
    "why": "Karşılıklı yüzler paralel düzlemlerdedir."
  },
  {
    "id": "attention-1",
    "cat": "attention",
    "level": 1,
    "type": "choice",
    "q": "Hangisi diğerlerinden farklıdır?",
    "opts": [
      "Kare",
      "Dikdörtgen",
      "Üçgen",
      "Paralelkenar"
    ],
    "a": 2,
    "why": "Üçgenin 3 kenarı, diğerlerinin 4 kenarı vardır."
  },
  {
    "id": "attention-2",
    "cat": "attention",
    "level": 2,
    "type": "choice",
    "q": "Aşağıdaki dizide kaç tane ★ vardır? ★ ● ★ ▲ ★ ■ ● ★",
    "opts": [
      "3",
      "4",
      "5",
      "6"
    ],
    "a": 1,
    "why": "Dizide dört yıldız bulunur."
  },
  {
    "id": "attention-3",
    "cat": "attention",
    "level": 3,
    "type": "choice",
    "q": "Hangi ikili tamamen aynıdır?",
    "opts": [
      "AB7K / AB7K",
      "M2N8 / M2M8",
      "P4R6 / P4R9",
      "T5S3 / T5S8"
    ],
    "a": 0,
    "why": "İlk ikilide tüm karakterler aynı sıradadır."
  },
  {
    "id": "attention-4",
    "cat": "attention",
    "level": 4,
    "type": "choice",
    "q": "Bir tabloda 4 satır ve 3 sütun varsa toplam kaç hücre vardır?",
    "opts": [
      "7",
      "10",
      "12",
      "14"
    ],
    "a": 2,
    "why": "4 × 3 = 12 hücre."
  },
  {
    "id": "attention-5",
    "cat": "attention",
    "level": 5,
    "type": "choice",
    "q": "Şu dizide kaç farklı harf var? A B A C B A D",
    "opts": [
      "3",
      "4",
      "5",
      "7"
    ],
    "a": 1,
    "why": "Farklı harfler A, B, C ve D olmak üzere 4 tanedir."
  },
  {
    "id": "problems-1",
    "cat": "problems",
    "level": 1,
    "type": "choice",
    "q": "Bir çiftlikte tavuk ve tavşanların toplamı 5 hayvan, ayak sayısı 14'tür. Kaç tavşan vardır?",
    "opts": [
      "1",
      "2",
      "3",
      "4"
    ],
    "a": 1,
    "why": "2 tavşan 8, 3 tavuk 6 ayak eder. Toplam 14 ayak."
  },
  {
    "id": "problems-2",
    "cat": "problems",
    "level": 2,
    "type": "choice",
    "q": "Bir otobüste 12 yolcu var. İlk durakta 5 kişi inip 3 kişi biniyor. Otobüste kaç kişi olur?",
    "opts": [
      "8",
      "10",
      "12",
      "14"
    ],
    "a": 1,
    "why": "12 - 5 + 3 = 10."
  },
  {
    "id": "problems-3",
    "cat": "problems",
    "level": 3,
    "type": "choice",
    "q": "Bir kitap 120 sayfa. İlk gün 35, ikinci gün 28 sayfa okursan kaç sayfa kalır?",
    "opts": [
      "47",
      "57",
      "63",
      "67"
    ],
    "a": 1,
    "why": "120 - 35 - 28 = 57 sayfa."
  },
  {
    "id": "problems-4",
    "cat": "problems",
    "level": 4,
    "type": "choice",
    "q": "Bir bahçeye 4 sıra, her sıraya 7 fidan dikiliyor. 5 fidan kurursa kaç fidan kalır?",
    "opts": [
      "21",
      "23",
      "25",
      "28"
    ],
    "a": 1,
    "why": "4 × 7 = 28; 28 - 5 = 23."
  },
  {
    "id": "problems-5",
    "cat": "problems",
    "level": 5,
    "type": "choice",
    "q": "Zeynep'in 3 kutusunda 8'er kalem var. 7 kalemini arkadaşına verirse kaç kalemi kalır?",
    "opts": [
      "15",
      "17",
      "19",
      "21"
    ],
    "a": 1,
    "why": "3 × 8 = 24; 24 - 7 = 17."
  },
  {
    "id": "arena-1",
    "cat": "arena",
    "level": 1,
    "type": "choice",
    "q": "Bir oyunda 2 hamle hakkın var. 4 puanlık ve 7 puanlık hamleleri seçersen toplam kaç puan alırsın?",
    "opts": [
      "9",
      "10",
      "11",
      "12"
    ],
    "a": 2,
    "why": "4 + 7 = 11 puan."
  },
  {
    "id": "arena-2",
    "cat": "arena",
    "level": 2,
    "type": "choice",
    "q": "20 puanın var. 8 puanlık bir hamle yapıp 5 puan bonus alırsan kaç puanın olur?",
    "opts": [
      "12",
      "15",
      "17",
      "25"
    ],
    "a": 2,
    "why": "20 - 8 + 5 = 17."
  },
  {
    "id": "arena-3",
    "cat": "arena",
    "level": 3,
    "type": "choice",
    "q": "Bir strateji oyununda 3 canın var. Her yanlış hamle 1 can götürüyor. İki yanlış hamleden sonra kaç canın kalır?",
    "opts": [
      "0",
      "1",
      "2",
      "3"
    ],
    "a": 1,
    "why": "3 - 2 = 1 can."
  },
  {
    "id": "arena-4",
    "cat": "arena",
    "level": 4,
    "type": "choice",
    "q": "Bir takım 4 turda sırasıyla 5, 8, 3 ve 6 puan alıyor. Toplam puanı kaçtır?",
    "opts": [
      "20",
      "21",
      "22",
      "23"
    ],
    "a": 2,
    "why": "5 + 8 + 3 + 6 = 22."
  },
  {
    "id": "arena-5",
    "cat": "arena",
    "level": 5,
    "type": "choice",
    "q": "Bir oyunda 30 enerji puanın var. Her adım 4 puan harcatıyor. En fazla kaç tam adım atabilirsin?",
    "opts": [
      "6",
      "7",
      "8",
      "9"
    ],
    "a": 1,
    "why": "7 adım 28 puan harcar. 8 adım için 32 puan gerekir."
  },
  {
    "id": "shapes-1",
    "cat": "shapes",
    "level": 1,
    "type": "choice",
    "q": "Bir karenin bir köşegeni çizildiğinde kaç üçgen oluşur?",
    "opts": [
      "1",
      "2",
      "3",
      "4"
    ],
    "a": 1,
    "why": "Köşegen kareyi iki üçgene ayırır."
  },
  {
    "id": "shapes-2",
    "cat": "shapes",
    "level": 2,
    "type": "choice",
    "q": "Bir beşgenin kaç kenarı vardır?",
    "opts": [
      "4",
      "5",
      "6",
      "8"
    ],
    "a": 1,
    "why": "Beşgenin 5 kenarı vardır."
  },
  {
    "id": "shapes-3",
    "cat": "shapes",
    "level": 3,
    "type": "choice",
    "q": "Bir şeklin 6 eşit kenarı ve 6 köşesi varsa bu şeklin adı nedir?",
    "opts": [
      "Beşgen",
      "Altıgen",
      "Yedigen",
      "Sekizgen"
    ],
    "a": 1,
    "why": "Altıgenin 6 kenarı ve 6 köşesi vardır."
  },
  {
    "id": "shapes-4",
    "cat": "shapes",
    "level": 4,
    "type": "choice",
    "q": "Bir dikdörtgenin kısa kenarı 4 cm, uzun kenarı 7 cm. Çevresi kaç cm'dir?",
    "opts": [
      "11",
      "18",
      "22",
      "28"
    ],
    "a": 2,
    "why": "Çevre = 2 × (4 + 7) = 22 cm."
  },
  {
    "id": "shapes-5",
    "cat": "shapes",
    "level": 5,
    "type": "choice",
    "q": "Bir tangram karesinde 7 parça bulunur. Bu parçalardan kaç tanesi üçgendir?",
    "opts": [
      "3",
      "4",
      "5",
      "6"
    ],
    "a": 2,
    "why": "Standart tangramda 5 üçgen, 1 kare ve 1 paralelkenar bulunur."
  }
];

const seed = () => ({
  classes:makeClasses(),
  students:[
    {id:"s1",name:"Örnek Öğrenci 1",code:"ZK5A1001",pin:"123456",classId:classIdFor("5/A"),active:true,createdAt:Date.now()},
    {id:"s2",name:"Örnek Öğrenci 2",code:"ZK5A1002",pin:"234567",classId:classIdFor("5/A"),active:true,createdAt:Date.now()},
    {id:"s3",name:"Örnek Öğrenci 3",code:"ZK5B1001",pin:"345678",classId:classIdFor("5/B"),active:true,createdAt:Date.now()}
  ],
  attempts:[],
  assignments:[]
});
function readData(){
  try {
    const x=JSON.parse(localStorage.getItem(STORE));
    if(!x) return seed();
    const oldClasses=x.classes||[];
    const oldNameById=new Map(oldClasses.map(c=>[c.id,c.name]));
    const canonical=makeClasses();
    const normalize=value=>String(value||"").replace(/\s/g,"").replace("-", "/").toLocaleUpperCase("tr-TR");
    const classByName=new Map(canonical.map(c=>[normalize(c.name),c.id]));
    const classIdForStudent=student=>{
      const oldName=oldNameById.get(student.classId)||(student.classId==="c5a"?"5/A":student.classId==="c5b"?"5/B":"5/A");
      return classByName.get(normalize(oldName))||classIdFor("5/A");
    };
    x.students=(x.students||[]).map(student=>({...student,classId:classIdForStudent(student),code:student.code||("ZK-"+crypto.randomUUID().replace(/-/g,"").slice(0,8).toUpperCase()),pin:student.pin||"123456"}));
    x.assignments=(x.assignments||[]).map(a=>({...a,classId:oldNameById.has(a.classId)?(classByName.get(normalize(oldNameById.get(a.classId)))||classIdFor("5/A")):(a.classId||classIdFor("5/A"))}));
    x.classes=canonical;
    x.attempts=x.attempts||[];
    return x;
  } catch { return seed(); }
}
function writeData(x){ localStorage.setItem(STORE,JSON.stringify(x)); }
function App(){
  const [db,setDb]=useState(readData);
  const [session,setSession]=useState(()=>{try{return JSON.parse(localStorage.getItem("zk-session-v1"))||null}catch{return null}});
  const [adminPass,setAdminPass]=useState("");
  const [loginName,setLoginName]=useState("");
  const [registerGrade,setRegisterGrade]=useState("");
  const [registerSection,setRegisterSection]=useState("");
  const [newGrade,setNewGrade]=useState("");
  const [newSection,setNewSection]=useState("");
  const [loginPin,setLoginPin]=useState("");
  const [loginMode,setLoginMode]=useState("login");
  const [registerPassword,setRegisterPassword]=useState("");
  const [registerPassword2,setRegisterPassword2]=useState("");
  const [expandedStudent,setExpandedStudent]=useState(null);
  const [error,setError]=useState("");
  const [view,setView]=useState("overview");
  const [search,setSearch]=useState("");
  const [selectedClass,setSelectedClass]=useState("all");
  const [modal,setModal]=useState("");
  const [newName,setNewName]=useState("");
  const [newClass,setNewClass]=useState("");
  const [newClassName,setNewClassName]=useState("");
  const [activePuzzle,setActivePuzzle]=useState(null);
  const [chosen,setChosen]=useState(null);
  const [feedback,setFeedback]=useState(null);
  const [assignmentTitle,setAssignmentTitle]=useState("");
  const [assignmentCat,setAssignmentCat]=useState("shapes");
  const [assignmentClass,setAssignmentClass]=useState(classIdFor("5/A"));

  useEffect(()=>writeData(db),[db]);
  useEffect(()=>{if(session)localStorage.setItem("zk-session-v1",JSON.stringify(session));else localStorage.removeItem("zk-session-v1");},[session]);
  const update=(fn)=>setDb(old=>{const copy=structuredClone(old);fn(copy);return copy;});
  const isAdmin=session?.role==="admin";
  const student=session?.role==="student" ? db.students.find(s=>s.id===session.id) : null;
  const myAttempts=student?db.attempts.filter(a=>a.studentId===student.id):[];
  const totalCorrect=myAttempts.filter(a=>a.correct).length;
  const totalPoints=myAttempts.reduce((n,a)=>n+(a.points||0),0);
  const filteredStudents=db.students.filter(s=>(selectedClass==="all"||s.classId===selectedClass)&&(`${s.name} ${s.code}`).toLowerCase().includes(search.toLowerCase()));

  function adminLogin(e){e.preventDefault();if(adminPass==="147258"){setSession({role:"admin"});setView("overview");setError("");}else setError("Yönetici parolası hatalı.");}
  function studentLogin(e){e.preventDefault();const name=loginName.trim().replace(/\s+/g," ").toLocaleLowerCase("tr-TR");if(!name||!loginPin){setError("Ad ve şifre bilgilerini gir.");return;}const matches=db.students.filter(x=>x.name.trim().replace(/\s+/g," ").toLocaleLowerCase("tr-TR")===name&&x.active&&String(x.password??x.pin??"123456")===loginPin);if(matches.length===0){setError("Öğrenci bulunamadı veya şifre hatalı.");return;}if(matches.length>1){setError("Aynı ad ve şifre birden fazla öğrencide kayıtlı. Öğretmeninden yardım iste.");return;}setSession({role:"student",id:matches[0].id});setError("");}
  function studentRegister(e){e.preventDefault();const name=loginName.trim().replace(/\s+/g," ");if(!name||!registerGrade||!registerSection||!registerPassword){setError("Bilgiler eksik.");return;}if(registerPassword!==registerPassword2){setError("Şifreler eşleşmiyor.");return;}const duplicateCredentials=db.students.some(x=>x.active&&x.name.trim().replace(/\s+/g," ").toLocaleLowerCase("tr-TR")===name.toLocaleLowerCase("tr-TR")&&String(x.password??x.pin??"")===registerPassword);if(duplicateCredentials){setError("Aynı ad ve şifre başka bir öğrencide kullanılıyor. Lütfen farklı bir şifre belirle.");return;}const classId=classIdFor(registerGrade+"/"+registerSection);const exists=db.students.some(x=>x.active&&x.classId===classId&&x.name.trim().replace(/\s+/g," ").toLocaleLowerCase("tr-TR")===name.toLocaleLowerCase("tr-TR"));if(exists){setError("Bu öğrenci bu sınıfta zaten kayıtlı.");return;}const studentId=crypto.randomUUID();const code="ZK-"+crypto.randomUUID().replace(/-/g,"").slice(0,8).toUpperCase();update(d=>d.students.push({id:studentId,name,code,password:registerPassword,classId,active:true,createdAt:Date.now()}));setSession({role:"student",id:studentId});setError("");setRegisterPassword("");setRegisterPassword2("");setRegisterGrade("");setRegisterSection("");}
  function logout(){setSession(null);setAdminPass("");setLoginPin("");setLoginName("");setRegisterGrade("");setRegisterSection("");setActivePuzzle(null);setFeedback(null);}
  function addStudent(e){e.preventDefault();const name=newName.trim().replace(/\s+/g," ");if(!name||!newGrade||!newSection)return;const classId=classIdFor(newGrade+"/"+newSection);const code="ZK-"+crypto.randomUUID().replace(/-/g,"").slice(0,8).toUpperCase();const pin=String(Math.floor(100000+Math.random()*900000));update(d=>d.students.push({id:crypto.randomUUID(),name,code,pin,classId,active:true,createdAt:Date.now()}));setNewName("");setNewGrade("");setNewSection("");setError("");setModal("created");}
  function addClass(e){e.preventDefault();setModal("");}
  function deleteStudent(id){if(!confirm("Bu öğrenciyi silmek istediğinize emin misiniz?"))return;update(d=>{d.students=d.students.filter(s=>s.id!==id);d.attempts=d.attempts.filter(a=>a.studentId!==id);});}
  function playPuzzle(p){setActivePuzzle(p);setChosen(null);setFeedback(null);setView("play");}
  function submitAnswer(){if(chosen===null||!activePuzzle)return;const correct=Number(chosen)===activePuzzle.a;const attempt={id:crypto.randomUUID(),studentId:student.id,puzzleId:activePuzzle.id,category:activePuzzle.cat,correct,points:correct?10:0,createdAt:Date.now()};update(d=>d.attempts.push(attempt));setFeedback({correct,why:activePuzzle.why});}
  function startAssignment(){if(!assignmentTitle.trim())return;update(d=>d.assignments.push({id:crypto.randomUUID(),title:assignmentTitle,category:assignmentCat,classId:assignmentClass,createdAt:Date.now()}));setAssignmentTitle("");setModal("");}
  const categoryStats=categories.map(c=>{const done=myAttempts.filter(x=>x.category===c.id&&(x.gameCompletion===true||String(x.puzzleId||"").startsWith("drag-"+c.id+"-")));const unique=new Set(done.map(x=>x.gameLevel||x.level||x.puzzleId));const count=Math.min(20,unique.size);return {...c,count,rate:Math.round(count/20*100)};});
  const studentName=(id)=>db.students.find(s=>s.id===id)?.name||"Silinmiş öğrenci";
  const className=(id)=>db.classes.find(c=>c.id===id)?.name||"Sınıf yok";

  if(!session) return <div className="login-shell"><div className="login-art"><div className="art-grid"/><div className="orb orb1"/><div className="orb orb2"/><div className="art-glow art-glow-one"/><div className="art-glow art-glow-two"/><div className="brand-mark"><Brain size={31}/></div><p className="eyebrow">MERAK ET · DÜŞÜN · KEŞFET</p><h1>Zihin<br/><span>Kaşifleri</span></h1><p className="hero-copy">Merakınla keşfet.<br/>Aklınla sınırları aş.</p><div className="floating-puzzle"><div className="puzzle-orbit orbit-a"/><div className="puzzle-orbit orbit-b"/><Puzzle size={68}/><Sparkles className="spark" size={22}/><span className="puzzle-caption">THINK · EXPLORE · SOLVE</span></div><div className="art-footer"><span>01 / 09</span><i/><span>AKLININ POTANSİYELİNİ KEŞFET</span></div></div><div className="login-panel"><div className="mobile-brand"><Brain/> Zihin Kaşifleri</div><div className="login-card"><div className="login-tabs"><button type="button" className={loginMode==="login"?"active":""} onClick={()=>{setLoginMode("login");setError("");}}>Giriş Yap</button><button type="button" className={loginMode==="register"?"active":""} onClick={()=>{setLoginMode("register");setError("");}}>Kayıt Ol</button></div><h2>Kaşif, seni bekliyor!</h2>{loginMode==="login"?<form onSubmit={studentLogin} className="form-stack"><label>Adın<input required value={loginName} onChange={e=>setLoginName(e.target.value)} autoComplete="username"/></label><label>Şifren<input required value={loginPin} onChange={e=>setLoginPin(e.target.value)} autoComplete="current-password" type="password"/></label><button className="primary-btn" type="submit">Öğrenci olarak giriş yap <ChevronRight size={18}/></button></form>:<form onSubmit={studentRegister} className="form-stack"><label>Adın ve soyadın<input required value={loginName} onChange={e=>setLoginName(e.target.value)} autoComplete="name"/></label><label>Sınıf<select required value={registerGrade} onChange={e=>setRegisterGrade(e.target.value)}><option value="">Sınıf seç</option>{[1,2,3,4,5,6,7,8].map(n=><option key={n} value={String(n)}>{n}. sınıf</option>)}</select></label><label>Şube<select required value={registerSection} onChange={e=>setRegisterSection(e.target.value)}><option value="">Şube seç</option><option value="A">A</option><option value="B">B</option></select></label><label>Şifren<input required value={registerPassword} onChange={e=>setRegisterPassword(e.target.value)} type="password" autoComplete="new-password"/></label><label>Şifreni tekrar yaz<input required value={registerPassword2} onChange={e=>setRegisterPassword2(e.target.value)} type="password" autoComplete="new-password"/></label><button className="primary-btn" type="submit">Kayıt ol <ChevronRight size={18}/></button></form>}<div className="separator"><span>veya</span></div><button className="outline-btn full" onClick={()=>setModal("adminLogin")}><ShieldCheck size={17}/> Yönetici girişi</button>{error&&<p className="error">{error}</p>}</div><p className="login-foot">© 2026 Zihin Kaşifleri · Eğitim amaçlı MVP</p></div>{modal==="adminLogin"&&<div className="modal-backdrop"><form className="modal" onSubmit={adminLogin}><button type="button" className="close" onClick={()=>setModal("")}><X/></button><div className="modal-icon"><LockKeyhole/></div><h3>Yönetici girişi</h3><label>Yönetici parolası<input autoFocus type="password" value={adminPass} onChange={e=>setAdminPass(e.target.value)} /></label>{error&&<p className="error">{error}</p>}<button className="primary-btn full">Giriş yap</button></form></div>}</div>;

  if(student) return <div className="app-shell"><header className="topbar"><div className="brand"><div className="brand-icon"><Brain/></div><span>Zihin <b>Kaşifleri</b></span></div><div className="top-right"><span className="student-chip">{className(student.classId)} · Kaşif</span><button className="icon-btn" onClick={logout}><LogOut size={18}/></button></div></header><main className="student-main"><section className="welcome-banner"><div><p className="eyebrow">MERHABA, KAŞİF!</p><h1>{student.name.split(" ")[0]} 👋</h1><p>Bugün hangi gizemi çözmek istersin?</p><div className="welcome-stats"><span><Star size={16}/> {totalPoints} puan</span><span><CheckCircle2 size={16}/> {myAttempts.length} deneme</span></div></div><div className="welcome-graphic"><Brain size={92}/><Sparkles size={24}/></div></section><button className="crystal-feature" onClick={()=>setView("world")}><span className="crystal-feature-icon">✦</span><span className="crystal-feature-copy"><small>3B MACERA DÜNYASI · 20 BÖLÜM</small><strong>Kristal Görevi</strong><em>Labirentleri keşfet, kristalleri topla, engelleri aş ve 20 bölümü tamamla.</em></span><span className="crystal-feature-cta">MACERAYA GİR →</span></button><div className="section-heading"><div><p className="eyebrow">KEŞFET VE ÖĞREN</p><h2>Oyun dünyaları</h2></div><span className="level-pill">Seviye {Math.min(5,1+Math.floor(totalPoints/100))}</span></div>{view!=="world"&&<div className="category-grid">{categories.map(c=>{const Icon=c.icon;return <button className="category-card" key={c.id} onClick={()=>setView(c.id)}><div className={`category-icon ${c.color}`}><Icon/></div><h3>{c.name}</h3><p>{c.desc}</p><span className="play-link">Oyunlara git <ChevronRight size={15}/></span></button>})}</div>}{view==="world"&&<div className="game-fullscreen"><div className="game-fullscreen-bar"><button type="button" className="game-fullscreen-back" onClick={()=>setView("overview")}>← Oyun dünyalarına dön</button><strong>✦ Kristal Görevi</strong><span>3B MACERA</span></div><div className="game-fullscreen-content"><CrystalQuest studentName={student.name} onExit={()=>setView("overview")}/></div></div>}{view==="workshop"&&<GameWorkshop onBack={()=>setView("overview")}/>}{view!=="overview"&&view!=="play"&&view!=="workshop"&&view!=="world"&&<div className="game-fullscreen"><div className="game-fullscreen-bar"><button type="button" className="game-fullscreen-back" onClick={()=>setView("overview")}>← Oyun dünyalarına dön</button><strong>{categories.find(c=>c.id===view)?.name||"Oyun"}</strong><span>OYUN MODU</span></div><div className="game-fullscreen-content"><CategoryArcade category={categories.find(c=>c.id===view)||categories[0]} studentName={student.name} onComplete={(result)=>update(d=>{const level=Number(result?.level)||null;const key=level?`game-${view}-${level}`:`game-${view}-${Date.now()}`;if(!d.attempts.some(a=>a.studentId===student.id&&a.category===view&&a.puzzleId===key))d.attempts.push({id:crypto.randomUUID(),studentId:student.id,puzzleId:key,category:view,gameCompletion:true,gameLevel:level,correct:true,points:10,createdAt:Date.now()})})} onExit={()=>setView("overview")}/></div></div>}{view==="play"&&activePuzzle&&<section className="panel play-panel"><button className="text-btn" onClick={()=>setView(activePuzzle.cat)}>← Kategoriye dön</button><p className="eyebrow">BULMACA · SEVİYE {activePuzzle.level}</p><h2>{activePuzzle.q}</h2><div className="options-grid">{activePuzzle.opts.map((o,i)=><button disabled={!!feedback} className={`option ${chosen===i?"selected":""} ${feedback&&i===activePuzzle.a?"correct":feedback&&chosen===i&&!feedback.correct?"wrong":""}`} key={i} onClick={()=>setChosen(i)}><span>{String.fromCharCode(65+i)}</span>{o}</button>)}</div>{!feedback?<button className="primary-btn" disabled={chosen===null} onClick={submitAnswer}>Cevabımı kontrol et</button>:<div className={`feedback ${feedback.correct?"good":"bad"}`}><strong>{feedback.correct?"Harika! Doğru cevap. +10 puan 🎉":"Bu kez olmadı, öğrenmeye devam!"}</strong><p>{feedback.why}</p><button className="primary-btn" onClick={()=>{setActivePuzzle(null);setFeedback(null);setView("overview")}}>Oyunlara dön</button></div>}</section>}{view!=="world"&&<section className="panel"><div className="panel-head"><div><p className="eyebrow">GELİŞİMİN</p><h2>Benim ilerlemem</h2></div><Trophy className="muted-icon"/></div><div className="progress-grid">{categoryStats.map(c=><div className="progress-item" key={c.id}><div className="progress-title"><span>{c.name}</span><b>{c.rate}%</b></div><div className="progress-track"><div style={{width:`${c.rate}%`}}/></div><small>{c.count} / 20 görev tamamlandı</small></div>)}</div></section>}</main><footer className="footer">Zihin Kaşifleri · Düşünmenin sınırı yok.</footer></div>;

  const adminCategoryStats=categories.map(c=>{const rows=db.attempts.filter(a=>a.category===c.id);const correct=rows.filter(a=>a.correct).length;return {...c,total:rows.length,rate:rows.length?Math.round(correct/rows.length*100):0};});
  const adminStudentStats=db.students.map(s=>{const rows=db.attempts.filter(a=>a.studentId===s.id);const correct=rows.filter(a=>a.correct).length;return {...s,total:rows.length,rate:rows.length?Math.round(correct/rows.length*100):0};}).sort((a,b)=>b.total-a.total).slice(0,5);
  const nav=[["overview","Genel Bakış",ChartNoAxesCombined],["students","Öğrenciler",Users],["assignments","Görevler",Target],["reports","Gelişim Raporları",Trophy]];
  return <div className="admin-shell"><aside className="sidebar"><div className="brand side-brand"><div className="brand-icon"><Brain/></div><span>Zihin <b>Kaşifleri</b></span></div><div className="admin-label">YÖNETİM</div><nav>{nav.map(([id,label,Icon])=><button key={id} className={view===id?"nav-item active":"nav-item"} onClick={()=>setView(id)}><Icon size={18}/>{label}</button>)}</nav><div className="sidebar-bottom"><div className="admin-avatar">YK</div><div><strong>Yönetici</strong><small>Tek yönetici hesabı</small></div><button className="icon-btn" onClick={logout}><LogOut size={17}/></button></div></aside><main className="admin-content"><header className="admin-top"><div><p className="eyebrow">ZİHİN KAŞİFLERİ / YÖNETİM</p><h1>{nav.find(n=>n[0]===view)?.[1]||"Yönetim"}</h1></div><span className="admin-tag"><ShieldCheck size={15}/> Yönetici modu</span></header>
  {view==="overview"&&<><div className="metric-grid"><Metric icon={Users} label="Toplam öğrenci" value={db.students.length} color="blue"/><Metric icon={ChartNoAxesCombined} label="Oyun kategorisi" value={categories.length} color="purple"/><Metric icon={Puzzle} label="Çözülen bulmaca" value={db.attempts.length} color="orange"/><Metric icon={ChartNoAxesCombined} label="Genel başarı" value={`${db.attempts.length?Math.round(db.attempts.filter(a=>a.correct).length/db.attempts.length*100):0}%`} color="green"/></div><div className="two-col"><section className="panel"><div className="panel-head"><div><p className="eyebrow">SINIFLAR</p><h2>Sınıf görünümü</h2></div><button className="text-btn" onClick={()=>setView("classes")}>Tümünü gör</button></div>{db.classes.map(c=><div className="class-line" key={c.id}><div className="class-badge"><School/></div><div><strong>{c.name}</strong><small>{db.students.filter(s=>s.classId===c.id).length} öğrenci</small></div><span className="line-end">{c.year}</span></div>)}</section><section className="panel"><div className="panel-head"><div><p className="eyebrow">SON ETKİNLİKLER</p><h2>Son çözümler</h2></div><Clock3 className="muted-icon"/></div>{db.attempts.slice(-5).reverse().map(a=><div className="activity-line" key={a.id}><span className={a.correct?"activity-dot good-dot":"activity-dot bad-dot"}/><div><strong>{studentName(a.studentId)}</strong><small>{categories.find(c=>c.id===a.category)?.name||"Bulmaca"}</small></div><b>{a.correct?"+10":"0"} puan</b></div>)}{!db.attempts.length&&<p className="empty">Henüz oyun etkinliği yok. Öğrenciler giriş yaptığında sonuçlar burada görünür.</p>}</section></div><div className="admin-insight-grid"><section className="panel admin-insight"><div className="panel-head"><div><p className="eyebrow">OYUN ANALİZİ</p><h2>Kategori performansı</h2></div><ChartNoAxesCombined className="muted-icon"/></div>{adminCategoryStats.map(c=><div className="admin-category-row" key={c.id}><div><strong>{c.name}</strong><small>{c.total} tamamlanan oyun</small></div><b>%{c.rate}</b><div className="progress-track"><div style={{width:`${c.rate}%`}}/></div></div>)}</section><section className="panel admin-insight"><div className="panel-head"><div><p className="eyebrow">ÖĞRENCİ TAKİBİ</p><h2>En aktif kaşifler</h2></div><Trophy className="muted-icon"/></div>{adminStudentStats.map((s,i)=><div className="admin-student-row" key={s.id}><span className="admin-rank">{String(i+1).padStart(2,"0")}</span><div><strong>{s.name}</strong><small>{className(s.classId)} · {s.total} oyun</small></div><b>%{s.rate}</b></div>)}{!adminStudentStats.some(s=>s.total>0)&&<p className="empty">Henüz öğrenci etkinliği kaydedilmedi.</p>}</section></div><section className="admin-data-notice"><div className="admin-data-icon"><ShieldCheck size={20}/></div><div><strong>Veri ve gizlilik durumu</strong><p>Bu sürüm öğrenci ve oyun kayıtlarını yalnızca açık olan tarayıcının yerel hafızasında tutuyor. Bu nedenle farklı cihazlardan gelen veriler henüz ortaklaşmıyor ve IP adresi kaydı bulunmuyor. Çok cihazlı sınıf kullanımı için güvenli sunucu veritabanı ve yönetici yetkilendirmesi kurulmalı.</p></div><span>YEREL DEMO</span></section></>}
  {view==="students"&&<section className="panel"><div className="panel-head"><div><p className="eyebrow">ÖĞRENCİ YÖNETİMİ</p><h2>Öğrenciler</h2></div><button className="primary-btn small" onClick={()=>setModal("student")}><Plus size={16}/> Öğrenci ekle</button></div><div className="toolbar"><div className="search-box"><Search size={17}/><input  value={search} onChange={e=>setSearch(e.target.value)}/></div><select value={selectedClass} onChange={e=>setSelectedClass(e.target.value)}><option value="all">Tüm sınıflar</option>{db.classes.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div><div className="student-directory">{filteredStudents.map(s=>{const at=db.attempts.filter(a=>a.studentId===s.id);const correct=at.filter(a=>a.correct).length;const rate=at.length?Math.round(correct/at.length*100):0;const stats=categories.map(c=>{const rows=at.filter(a=>a.category===c.id);const levels=new Set(rows.filter(a=>a.correct||a.gameCompletion).map(a=>Number(a.gameLevel||a.level||String(a.puzzleId||"").match(/-(\d+)$/)?.[1]||0)).filter(n=>n>0));const count=Math.min(20,levels.size);return {...c,level:count?Math.max(...levels):0,count,percent:Math.round(count/20*100),success:rows.length?Math.round(rows.filter(a=>a.correct).length/rows.length*100):0};});const overall=Math.round(stats.reduce((n,c)=>n+c.percent,0)/stats.length);return <article className="student-profile-card" key={s.id}><div className="student-profile-top"><div className="student-avatar">{s.name.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join("").toLocaleUpperCase("tr-TR")}</div><div className="student-identity"><strong>{s.name}</strong><small>{className(s.classId)}</small></div><div className="student-overall"><b>%{overall}</b><small>Genel ilerleme</small></div><button className="text-btn" onClick={()=>setExpandedStudent(expandedStudent===s.id?null:s.id)}>{expandedStudent===s.id?"Detayları gizle":"Kategorileri gör"} <ChevronRight size={15}/></button><button className="danger-icon" title="Öğrenciyi sil" onClick={()=>deleteStudent(s.id)}><Trash2 size={16}/></button></div><div className="student-quick-stats"><span><b>{at.length}</b> deneme</span><span><b>{correct}</b> doğru</span><span><b>%{rate}</b> cevap başarısı</span></div>{expandedStudent===s.id&&<div className="student-category-grid">{stats.map(c=><div className="student-category-progress" key={c.id}><div><strong>{c.name}</strong><b>Seviye {c.level}/20</b></div><div className="progress-track"><div style={{width:c.percent+"%"}}/></div><small>%{c.percent} tamamlandı · {c.count} seviye · %{c.success} doğru cevap</small></div>)}</div>}</article>})}</div>{!filteredStudents.length&&<p className="empty">Aramana uygun öğrenci bulunamadı.</p>}</section>}
  
  {view==="assignments"&&<section className="panel"><div className="panel-head"><div><p className="eyebrow">GÖREV MERKEZİ</p><h2>Görevler</h2></div><button className="primary-btn small" onClick={()=>setModal("assignment")}><Plus size={16}/> Görev oluştur</button></div>{db.assignments.map(a=><div className="assignment-line" key={a.id}><div className="class-badge"><Target/></div><div><strong>{a.title}</strong><small>{className(a.classId)} · {categories.find(c=>c.id===a.category)?.name}</small></div><span className="line-end">{db.attempts.filter(x=>x.category===a.category&&db.students.find(s=>s.id===x.studentId)?.classId===a.classId).length} deneme</span></div>)}{!db.assignments.length&&<p className="empty">Henüz görev oluşturulmadı.</p>}</section>}
  {view==="reports"&&<section className="report-dashboard"><div className="report-intro"><div><p className="eyebrow">KAŞİF PERFORMANS ANALİZİ</p><h2>Gelişim Raporları</h2><p>Öğrenci ve kategori bazında ilerleme, başarı ve etkinlik özeti.</p></div><div className="report-period"><span>RAPOR KAPSAMI</span><strong>Tüm zamanlar</strong></div></div><div className="report-kpis"><div><small>TOPLAM ÖĞRENCİ</small><strong>{db.students.length}</strong></div><div><small>OYUN DENEMESİ</small><strong>{db.attempts.length}</strong></div><div><small>DOĞRU CEVAP ORANI</small><strong>%{db.attempts.length?Math.round(db.attempts.filter(a=>a.correct).length/db.attempts.length*100):0}</strong></div><div><small>OYUN KATEGORİSİ</small><strong>{categories.length}</strong></div></div><div className="report-columns"><section className="report-panel"><div className="report-panel-head"><div><span>KATEGORİ ANALİZİ</span><h3>Oyun dünyalarının performansı</h3></div><ChartNoAxesCombined/></div>{adminCategoryStats.map(c=><div className="report-category" key={c.id}><div><strong>{c.name}</strong><b>%{c.rate}</b></div><div className="progress-track"><div style={{width:c.rate+"%"}}/></div><small>{c.total} deneme</small></div>)}</section><section className="report-panel"><div className="report-panel-head"><div><span>ÖĞRENCİ LİDERLİĞİ</span><h3>Gelişim sıralaması</h3></div><Trophy/></div>{adminStudentStats.map((s,i)=><div className="report-rank-row" key={s.id}><i>{String(i+1).padStart(2,"0")}</i><div><strong>{s.name}</strong><small>{className(s.classId)} · {s.total} deneme</small></div><b>%{s.rate}</b></div>)}{!adminStudentStats.length&&<p className="empty">Henüz raporlanabilir etkinlik yok.</p>}</section></div><section className="report-panel report-student-detail"><div className="report-panel-head"><div><span>BİREYSEL GELİŞİM</span><h3>Öğrenci bazlı kategori ilerlemesi</h3></div><Users/></div>{db.students.map(s=>{const rows=db.attempts.filter(a=>a.studentId===s.id);return <div className="report-person" key={s.id}><div className="report-person-head"><strong>{s.name}</strong><span>{className(s.classId)} · {rows.length} deneme</span></div><div className="report-person-grid">{categories.map(c=>{const lev=new Set(rows.filter(a=>a.category===c.id&&(a.correct||a.gameCompletion)).map(a=>Number(a.gameLevel||a.level||String(a.puzzleId||"").match(/-(\d+)$/)?.[1]||0)).filter(n=>n>0));const pct=Math.round(Math.min(20,lev.size)/20*100);return <div key={c.id}><span>{c.name}</span><b>Sv. {lev.size?Math.max(...lev):0}/20 · %{pct}</b><div className="progress-track"><div style={{width:pct+"%"}}/></div></div>})}</div></div>})}</section></section>}
  </main>
  {modal==="student"&&<div className="modal-backdrop"><form className="modal" onSubmit={addStudent}><button type="button" className="close" onClick={()=>setModal("")}><X/></button><h3>Yeni öğrenci ekle</h3>{error&&<p className="error">{error}</p>}<label>Adı soyadı<input required value={newName} onChange={e=>setNewName(e.target.value)} /></label><label>Sınıf<select required value={newGrade} onChange={e=>setNewGrade(e.target.value)}><option value="">Sınıf seçin</option>{[1,2,3,4,5,6,7,8].map(n=><option key={n} value={String(n)}>{n}. sınıf</option>)}</select></label><label>Şube<select required value={newSection} onChange={e=>setNewSection(e.target.value)}><option value="">Şube seçin</option><option value="A">A</option><option value="B">B</option></select></label><button className="primary-btn full">Öğrenciyi oluştur</button></form></div>}
  {modal==="created"&&<div className="modal-backdrop"><div className="modal"><button className="close" onClick={()=>setModal("")}><X/></button><div className="modal-icon"><CheckCircle2/></div><h3>Öğrenci oluşturuldu</h3>{(()=>{const s=db.students[db.students.length-1];return <div className="credential-box"><span>Öğrenci</span><strong>{s.name}</strong><span>Sınıf</span><strong>{className(s.classId)}</strong><span>Giriş şifresi</span><strong>{s.pin}</strong><small>Giriş için adın + sınıfın + 6 haneli şifren kullanılacak.</small></div>})()}<button className="primary-btn full" onClick={()=>{setModal("");setView("students")}}>Tamam</button></div></div>}
  {modal==="class"&&<div className="modal-backdrop"><form className="modal" onSubmit={addClass}><button type="button" className="close" onClick={()=>setModal("")}><X/></button><h3>Yeni sınıf oluştur</h3><p className="muted">Yalnızca 5. sınıf şubeleri eklenebilir. Örnek: 5/C</p><label>Sınıf adı<input required value={newClassName} onChange={e=>setNewClassName(e.target.value)} pattern="5/[A-Za-z]"/></label><button className="primary-btn full">Sınıf oluştur</button></form></div>}
  {modal==="assignment"&&<div className="modal-backdrop"><form className="modal" onSubmit={e=>{e.preventDefault();startAssignment()}}><button type="button" className="close" onClick={()=>setModal("")}><X/></button><h3>Yeni görev oluştur</h3><label>Görev adı<input required value={assignmentTitle} onChange={e=>setAssignmentTitle(e.target.value)}/></label><label>Sınıf<select value={assignmentClass} onChange={e=>setAssignmentClass(e.target.value)}>{db.classes.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>Oyun kategorisi<select value={assignmentCat} onChange={e=>setAssignmentCat(e.target.value)}>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><button className="primary-btn full">Görevi yayınla</button></form></div>}
  </div>;
}


function ShapeDetective({studentName="Kaşif",onComplete}){
  const shapes=["tri","diamond","trapezoid","square","hex"];
  const shapeClip={tri:"polygon(50% 3%, 97% 94%, 3% 94%)",diamond:"polygon(50% 2%, 98% 50%, 50% 98%, 2% 50%)",trapezoid:"polygon(25% 5%, 75% 5%, 98% 95%, 2% 95%)",square:"polygon(8% 8%, 92% 8%, 92% 92%, 8% 92%)",hex:"polygon(25% 3%, 75% 3%, 98% 50%, 75% 97%, 25% 97%, 2% 50%)"};
  const shapeName={tri:"Üçgen",diamond:"Eşkenar dörtgen",trapezoid:"Yamuk",square:"Kare",hex:"Altıgen"};
  const [level,setLevel]=useState(1),[unlocked,setUnlocked]=useState(1),[placed,setPlaced]=useState({}),[pieces,setPieces]=useState([]),[selected,setSelected]=useState(null),[moves,setMoves]=useState(0),[seconds,setSeconds]=useState(0),[mistakes,setMistakes]=useState(0),[crystals,setCrystals]=useState(0),[won,setWon]=useState(false),[notice,setNotice]=useState("Bir modül seç. Döndür, gerekiyorsa aynala ve doğru yuvaya yerleştir."),[hint,setHint]=useState(false);
  const count=Math.min(3+Math.floor((level-1)/3),7);
  const targets=useMemo(()=>Array.from({length:count},(_,i)=>({id:i,shape:shapes[(i*2+Math.floor(level/2))%shapes.length],rotation:((i*73+level*31)%8)*45,flip:((i+level)%3===0)})),[level,count]);
  const makePieces=()=>targets.map(t=>({id:t.id,home:t.id,shape:t.shape,rotation:(t.rotation+(((t.id+level)%2===0)?90:180))%360,flip:!t.flip})).sort((a,b)=>((((a.id*17+level*11+seed*19)%23))-(((b.id*17+level*11+seed*19)%23))));
  const [seed,setSeed]=useState(0);
  useEffect(()=>{try{const p=JSON.parse(localStorage.getItem("zk-shape-detective-v3"))||{};setUnlocked(Math.max(1,Math.min(20,p.unlocked||1)));setCrystals(p.crystals||0)}catch{}},[]);
  useEffect(()=>{setPieces(makePieces());setPlaced({});setSelected(null);setMoves(0);setMistakes(0);setSeconds(0);setWon(false);setHint(false);setNotice("Modülleri hedef yuvalara yerleştir. Yön ve ayna kontrolü de önemli.");},[level,seed]);
  useEffect(()=>{if(won)return;const id=setInterval(()=>setSeconds(v=>v+1),1000);return()=>clearInterval(id)},[won,level]);
  const fmt=n=>String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");
  const selectedPiece=pieces.find(p=>p.id===selected);
  const rotate=()=>{if(selected===null||won)return;setPieces(old=>old.map(p=>p.id===selected?{...p,rotation:(p.rotation+45)%360}:p));setMoves(v=>v+1);setNotice("Modül 45° döndürüldü.")};
  const flip=()=>{if(selected===null||won)return;setPieces(old=>old.map(p=>p.id===selected?{...p,flip:!p.flip}:p));setMoves(v=>v+1);setNotice("Modülün yüzü değiştirildi.")};
  const place=(slot,pieceId)=>{if(won||pieceId===null||pieceId===undefined)return;const p=pieces.find(x=>x.id===pieceId),t=targets[slot];if(!p||!t||placed[slot]!==undefined)return;
    if(p.shape!==t.shape){setMistakes(v=>v+1);setNotice("Geometri uyuşmuyor. Kenar sayısını ve açıları karşılaştır.");return}
    if(p.rotation!==t.rotation){setMistakes(v=>v+1);setNotice("Yön henüz doğru değil. Modülü 45° döndürerek hizala.");return}
    if(p.flip!==t.flip){setMistakes(v=>v+1);setNotice("Bu modülün ayna yüzü gerekiyor. ⇋ Aynala aracını kullan.");return}
    const next={...placed,[slot]:p.id};setPlaced(next);setPieces(old=>old.filter(x=>x.id!==p.id));setSelected(null);setMoves(v=>v+1);setNotice("Modül kilitlendi. Çekirdek dengesi güçleniyor.");
    if(Object.keys(next).length===count){setWon(true);const newUnlocked=Math.max(unlocked,Math.min(20,level+1));setUnlocked(newUnlocked);setCrystals(v=>v+1);try{const old=JSON.parse(localStorage.getItem("zk-shape-detective-v3"))||{};localStorage.setItem("zk-shape-detective-v3",JSON.stringify({unlocked:newUnlocked,completed:level,crystals:(old.crystals||0)+1}))}catch{}onComplete?.({category:"shapes",level,moves:moves+1,seconds});}
  };
  useEffect(()=>{const key=e=>{if(won||selected===null)return;if(["r","f","arrowleft","arrowright"].includes(e.key.toLowerCase())){e.preventDefault();if(e.key.toLowerCase()==="f")flip();else rotate()}if(e.key==="Escape")setSelected(null)};window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key)},[selected,won,pieces]);
  const restart=()=>{setSeed(v=>v+1)};
  const next=()=>{if(level<20){setLevel(v=>v+1)}else{setLevel(1);setUnlocked(1)}};
  const resetAll=()=>{setLevel(1);setSeed(v=>v+1)};
  const dragStart=(e,p)=>{setSelected(p.id);e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",String(p.id))};
  const tier=level<=5?"KEŞİF":level<=10?"USTALIK":level<=15?"UZMAN":"EFSANE";
  return <section className="shape-detective sd-pro">
    <header className="sd-pro-head"><div><span className="sd-eyebrow">GEOMETRİ KATEDRALİ · ŞEKİL DEDEKTİFİ</span><h2>Kristal Mimarı <small>Operasyon {String(level).padStart(2,"0")}</small></h2><p>Dağılmış geometrik çekirdeği yeniden inşa et. Her modülün biçimini, yönünü ve yüzünü analiz et.</p></div><div className="sd-pro-hud"><span><b>{Object.keys(placed).length}/{count}</b><small>MODÜL</small></span><span><b>{moves}</b><small>HAMLE</small></span><span><b>{fmt(seconds)}</b><small>SÜRE</small></span><span><b>{mistakes}</b><small>HATA</small></span><span><b>◇ {crystals}</b><small>KRİSTAL</small></span></div></header>
    <div className="sd-pro-levels"><div><b>OPERASYON HARİTASI</b><small>{tier} · {level}/20</small></div><div className="sd-pro-level-row">{Array.from({length:20},(_,i)=>i+1).map(n=><button key={n} disabled={n>unlocked} className={(n===level?"active ":"")+(n<unlocked?"passed":"")} onClick={()=>setLevel(n)}>{n>unlocked?"🔒":n}</button>)}</div></div>
    <div className="sd-pro-mission"><div><span>GÖREV BRİFİNGİ</span><p>{level<6?"Temel geometrik modülleri tanı. Şekil, yön ve ayna yüzünü eşleştir.":level<11?"Modüller farklı açılarda geliyor. Her parçanın dönüş açısını dikkatle çöz.":level<16?"Aynalanmış modüller ve benzer geometriler bir arada. Acele etme, önce analiz et.":"Usta mimar operasyonu: yedi modül, karışık yönler ve sınırlı hata toleransı."}</p></div><div className="sd-pro-progress"><i style={{width:(Object.keys(placed).length/count*100)+"%"}}/></div></div>
    <div className="sd-pro-layout">
      <div className="sd-pro-board"><div className="sd-board-label"><span>◇ ÇEKİRDEK MATRİSİ</span><small>HEDEF YUVALAR · {count} MODÜL</small></div><div className="sd-pro-targets">{targets.map((t,i)=><button key={t.id} className={"sd-pro-target "+(placed[i]!==undefined?"filled":"")+(selected!==null?" ready":"")} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const id=Number(e.dataTransfer.getData("text/plain"));place(i,id)}} onClick={()=>place(i,selected)}><span className="sd-pro-target-shape" style={{clipPath:shapeClip[t.shape],transform:"rotate("+t.rotation+"deg) scaleX("+(t.flip?-1:1)+")"}}/>{placed[i]!==undefined?<b>✓</b>:<small>{String(i+1).padStart(2,"0")}</small>}</button>)}</div><div className="sd-board-foot"><span>HEDEF FORMU</span><b>{Object.keys(placed).length===count?"ÇEKİRDEK TAMAMLANDI":"SENKRONİZASYON BEKLENİYOR"}</b></div></div>
      <aside className="sd-pro-side"><div className="sd-side-title"><div><span>MODÜL ANALİZ MASASI</span><small>{pieces.length} PARÇA KALDI</small></div><button onClick={restart}>↻ Karıştır</button></div><div className="sd-pro-pieces">{pieces.map(p=><button key={p.id} draggable onDragStart={e=>dragStart(e,p)} onClick={()=>setSelected(p.id)} className={"sd-pro-piece "+(selected===p.id?"chosen":"")}><span className="sd-pro-piece-shape" style={{clipPath:shapeClip[p.shape],transform:"rotate("+p.rotation+"deg) scaleX("+(p.flip?-1:1)+")"}}/><b>{shapeName[p.shape]}</b><small>MODÜL {String(p.home+1).padStart(2,"0")}</small></button>)}</div>
        <div className="sd-pro-tools"><div><small>SEÇİLİ MODÜL</small><b>{selectedPiece?shapeName[selectedPiece.shape]+" · "+selectedPiece.rotation+"°"+(selectedPiece.flip?" · AYNA":""):"Henüz seçilmedi"}</b></div><button disabled={!selectedPiece} onClick={rotate}>↻ 45° DÖNDÜR <small>R</small></button><button disabled={!selectedPiece} onClick={flip}>⇋ AYNALA <small>F</small></button><button disabled={!selectedPiece} onClick={()=>setSelected(null)}>SEÇİMİ KALDIR <small>ESC</small></button></div>
        <div className="sd-pro-hint"><button onClick={()=>setHint(v=>!v)}>✦ {hint?"İPUCUNU GİZLE":"AKILLI İPUCU"}</button>{hint&&<p>Önce hedef yuvanın şekline bak. Sonra modülün açısını ve ayna durumunu eşleştir. Doğru parçayı seçmek tek başına yeterli değil.</p>}</div>
      </aside>
    </div>
    <p className={"sd-pro-notice "+(won?"success":"")}>{won?"✦ KRİSTAL ÇEKİRDEĞİ YENİDEN İNŞA EDİLDİ":notice}</p>
    {won&&<div className="sd-pro-victory"><div><span>OPERASYON TAMAMLANDI</span><h3>Geometri ustalığı! ✦</h3><p>{moves+1} hamle · {fmt(seconds)} · {mistakes} hata</p><b>+{Math.max(30,160-mistakes*15-Math.max(0,moves-count)*2)} XP · +1 KRİSTAL</b></div><div><button onClick={restart}>TEKRAR OYNA</button>{level<20&&<button className="next" onClick={next}>SONRAKİ OPERASYON →</button>}<button onClick={resetAll}>BAŞA DÖN</button></div></div>}
    <footer className="sd-pro-footer"><span>KAŞİF: {studentName}</span><span>KLAVYE: R DÖNDÜR · F AYNALA · ESC SEÇİMİ KALDIR</span></footer>
  </section>;
}

function CategoryArcade({category,studentName="Kaşif",onComplete,onExit}){
  if(category.id==="shapes") return <ShapeDetective studentName={studentName} onComplete={onComplete}/>;
  if(category.id==="numbers") return <NumbersMystery studentName={studentName} onComplete={onComplete} onExit={onExit}/>;
  if(STUDIO_IDS.includes(category.id)) return <PuzzleStudio key={category.id} category={category} studentName={studentName} onComplete={onComplete}/>;
  return <CategoryArcadeClassic category={category} studentName={studentName} onComplete={onComplete}/>;
}
function CategoryArcadeClassic({category,studentName="Kaşif",onComplete}){
  const [level,setLevel]=useState(1),[placed,setPlaced]=useState({}),[held,setHeld]=useState(null),[selected,setSelected]=useState([]),[path,setPath]=useState([0]),[found,setFound]=useState([]),[rotation,setRotation]=useState({x:-24,y:-32}),[moves,setMoves]=useState(0),[completed,setCompleted]=useState(false),[dragOrigin,setDragOrigin]=useState(null),[elapsed,setElapsed]=useState(0),[hintOpen,setHintOpen]=useState(false),[hintUsed,setHintUsed]=useState(false),[shapeNotice,setShapeNotice]=useState("");
  const reset=()=>{setPlaced({});setHeld(null);setSelected([]);setPath([0]);setFound([]);setRotation({x:-24,y:-32});setMoves(0);setCompleted(false);setElapsed(0);setHintOpen(false);setHintUsed(false);setShapeNotice("")};
  const chooseLevel=n=>{setLevel(n);reset()};
  useEffect(()=>{if(completed)return;const id=setInterval(()=>setElapsed(t=>t+1),1000);return()=>clearInterval(id)},[completed,level]);
  const finish=()=>{if(!completed){setCompleted(true);onComplete?.({category:category.id,level})}};
  const clock=String(Math.floor(elapsed/60)).padStart(2,"0")+":"+String(elapsed%60).padStart(2,"0");
  const difficulty=level<6?"KEŞİF":level<11?"USTALIK":level<16?"UZMAN":"EFSANE";
  const hintText=({logic:"Önce tekrar eden birimi bul. Her şeklin kaç adımda bir geri geldiğini incele.",numbers:"Taşları tek tek denemek yerine hedefe kalan farkı hesapla; büyük sayıyı en sona bırak.",strategy:"Hedefe düz gitmek zorunda değilsin. Duvarların çevresinden dolaşan en kısa rotayı düşün.",codes:"İlk ve son harfi karşılaştır. Şifreli dizideki tekrar aralıklarını takip et.",spatial:"Küpü küçük hareketlerle döndür. Önce üst yüzü, sonra yan yüzleri sırayla gör.",attention:"Hedef sembolün rengini ve biçimini aklında tut; satır satır tara.",problems:"İki kefenin toplamını ayrı ayrı hesapla. Eşitliği bozan taşı bul.",arena:"Her hamleden önce bir sonraki karenin güvenli olup olmadığını kontrol et.",shapes:"Önce dış sınırı tamamla, sonra içeride kalan parçaları yerleştir."})[category.id];
  const shuffle=a=>[...a].sort((x,y)=>((x*7+level*11+category.id.length*3)%19)-((y*7+level*11+category.id.length*3)%19));
  const count=Math.min(4+Math.floor((level-1)/2),12),sequence=Array.from({length:count},(_,i)=>((i+Math.floor((level-1)/3))%3));
  const numberValues=[level+2,level*2+3,level+4],numberTarget=numberValues.reduce((a,b)=>a+b,0);
  const cipher=Array.from({length:Math.min(3+Math.floor(level/3),8)},(_,i)=>String.fromCharCode(65+((i*3+level)%26)));
  const symbols=["◆","●","▲","■","★","⬟"],attentionTarget=symbols[(level-1)%symbols.length],attentionCells=Array.from({length:Math.min(12+level,30)},(_,i)=>i%5===0?attentionTarget:symbols[(i*3+level)%symbols.length]);
  const shapeSize=level<=5?3:level<=12?4:5,shapeCells=Array.from({length:shapeSize*shapeSize},(_,i)=>i);
  const shapeTiles=useMemo(()=>{const a=Array.from({length:shapeSize*shapeSize},(_,i)=>i+1);let seed=level*7919+category.id.length*101;for(let i=a.length-1;i>0;i--){seed=(seed*9301+49297)%233280;const j=Math.floor((seed/233280)*(i+1));[a[i],a[j]]=[a[j],a[i]]}if(a.every((v,i)=>v===i+1))[a[0],a[1]]=[a[1],a[0]];return a},[level,shapeSize,category.id]);
  const mazeSize=5,goal=24,walls=[6,8,12,16,18];
  const weightValues=[1+level%3,2+level%4,3+level%5,4+level%6],arenaGoal=24,arenaWalls=[6,7,13,17,18].filter(n=>((n+level)%3)!==0);
  const expectedCount=category.id==="logic"?count:category.id==="numbers"?3:category.id==="codes"?cipher.length:category.id==="shapes"?shapeCells.length:0;
  const acceptPiece=(slot,piece,expected)=>{if(completed||placed[slot]!==undefined||piece!==expected)return;const next={...placed,[slot]:piece};setPlaced(next);setMoves(m=>m+1);if(Object.keys(next).length===expectedCount)finish()};
  const acceptShapeTile=(slot)=>{if(completed||held===null)return;const value=held;if(placed[slot]===slot+1){setShapeNotice("Bu hücre zaten doğru. Başka bir konumu dene.");return}const next={...placed};Object.keys(next).forEach(k=>{if(next[k]===value)delete next[k]});next[slot]=value;setPlaced(next);setHeld(null);setMoves(m=>m+1);const solved=shapeCells.every((_,i)=>next[i]===i+1);setShapeNotice(solved?"Kristal mozaiği tamamlandı!":"Taş yerleşti. Sıradaki sayıyı bul.");if(solved)finish()};
  const removeShapeTile=(slot)=>{if(completed)return;const value=placed[slot];if(value===undefined)return;if(value===Number(slot)+1){setShapeNotice("Doğru yerleşen taş sabitlendi.");return}const next={...placed};delete next[slot];setPlaced(next);setHeld(value);setShapeNotice("Taşı geri aldın. Şimdi doğru hücreye bırak.")};
  const dragTile=(value,label,key=value)=><button key={key} draggable onDragStart={()=>setHeld(value)} onTouchStart={()=>setHeld(value)} onClick={()=>setHeld(value)} className={"drag-piece "+(held===value?"piece-held":"")}><span>{label}</span></button>;
  const dropSlot=(slot,expected,label)=><div key={slot} onDragOver={e=>e.preventDefault()} onDrop={()=>acceptPiece(slot,held,expected)} onClick={()=>acceptPiece(slot,held,expected)} className={"game-drop-slot "+(placed[slot]!==undefined?"filled-cell":"")}>{placed[slot]!==undefined?label:"Parçayı bırak"}</div>;
  const moveMaze=n=>{if(completed||walls.includes(n))return;const last=path[path.length-1];if(Math.abs(Math.floor(n/5)-Math.floor(last/5))+Math.abs(n%5-last%5)!==1||path.includes(n))return;const next=[...path,n];setPath(next);setMoves(m=>m+1);if(n===goal)finish()};
  const moveArena=n=>{if(completed||arenaWalls.includes(n))return;const last=selected.length?selected[selected.length-1]:0;if(Math.abs(Math.floor(n/5)-Math.floor(last/5))+Math.abs(n%5-last%5)!==1)return;const next=[...selected,n];setSelected(next);setMoves(m=>m+1);if(n===arenaGoal)finish()};
  const toggleFound=i=>{if(completed||found.includes(i)||attentionCells[i]!==attentionTarget)return;const next=[...found,i];setFound(next);if(next.length===attentionCells.filter(x=>x===attentionTarget).length)finish()};
  const startRotate=e=>{e.currentTarget.setPointerCapture?.(e.pointerId);setDragOrigin({x:e.clientX,y:e.clientY,rx:rotation.x,ry:rotation.y})};
  const moveRotate=e=>{if(dragOrigin)setRotation({x:Math.max(-80,Math.min(80,dragOrigin.rx-(e.clientY-dragOrigin.y)*.8)),y:dragOrigin.ry+(e.clientX-dragOrigin.x)*.8})};
  const stopRotate=()=>{if(dragOrigin){setDragOrigin(null);setMoves(m=>m+1)}};
  const heading=({logic:"Örüntü Mühendisliği",numbers:"Sayı Laboratuvarı",strategy:"Labirent Rotası",codes:"Şifre Çözücü",spatial:"Dönen Küp Atölyesi",attention:"Görsel Tarama",problems:"Denge Mühendisliği",arena:"Hamle Arenası",shapes:"Tangram Mimarı"})[category.id];
  return <section className="panel category-arcade">
    <div className="arcade-head"><div><p className="eyebrow">ELİNLE OYNA · DENE · KEŞFET</p><h2>{category.name}</h2><p className="muted">{heading}: Bu kategoriye özel 20 görev. Her görevde farklı bir mekanik ve giderek artan zorluk var.</p></div></div>
    <div className="arcade-hud"><div className="hud-stat"><span>AKTİF GÖREV</span><strong>{String(level).padStart(2,"0")} <small>/ 20</small></strong></div><div className="hud-progress"><div><span>KEŞİF İLERLEMESİ</span><b>{Math.round((level-1)/19*100)}%</b></div><i><span style={{width:((level-1)/19*100)+"%"}}/></i></div><div className="hud-stat"><span>HAMLE</span><strong>{moves}</strong></div><div className="hud-stat"><span>SÜRE</span><strong>{clock}</strong></div><div className="hud-stat"><span>KADEME</span><strong className="hud-tier">{difficulty}</strong></div></div><div className="level-picker"><b>GÖREV HARİTASI</b><div className="level-buttons">{Array.from({length:20},(_,i)=>i+1).map(n=><button key={n} className={level===n?"active":""} onClick={()=>chooseLevel(n)} aria-label={n+". görev"}>{n}</button>)}</div><div className="level-meta"><span className="level-difficulty">{difficulty} · Seviye {level}/20</span><button className={"hint-trigger "+(hintUsed?"hint-used":"")} onClick={()=>{setHintOpen(v=>!v);setHintUsed(true)}}>✦ {hintOpen?"İpucunu gizle":"Akıllı ipucu"}</button></div>{hintOpen&&<div className="smart-hint"><span>✦ KOÇUNUN NOTU</span><p>{hintText}</p></div>}</div>
    <div className="arcade-game"><div className="arcade-stage-top"><span>✦ ZİHİN KAŞİFLERİ / OYUN STÜDYOSU</span><span>SEVİYE {level} · UZMANLIK ROTASI</span></div>
      {category.id==="logic"&&<><div className="arcade-instructions"><span className="game-tag">ÖRÜNTÜYÜ TAMAMLA</span><h3>Şekil dizisinin devamını kur</h3><p>Üstteki sırayı incele. Karışık parçaları alttaki yuvalara doğru sırayla sürükle.</p></div><div className="category-play-area"><div className="logic-sequence">{sequence.map((v,i)=><span key={i} className={"logic-token token-"+v}>{["●","▲","■"][v]}</span>)}</div><div className="game-drop-row">{sequence.map((v,i)=>dropSlot(i,v,["●","▲","■"][v]))}</div><div className="piece-tray">{shuffle([0,1,2]).map(v=>dragTile(v,["●","▲","■"][v],"logic-"+v))}</div><small>Yerleşen: {Object.keys(placed).length}/{count}</small></div></>}
      {category.id==="numbers"&&<><div className="arcade-instructions"><span className="game-tag">SAYI TAŞLARINI YERLEŞTİR</span><h3>Hedef toplamı oluştur</h3><p>Üç sayı taşını doğru yuvalara sürükle. Her seviyede sayılar büyür.</p></div><div className="category-play-area"><h2 className="number-target">{numberTarget}</h2><p>Hedef toplam</p><div className="game-drop-row">{numberValues.map((v,i)=>dropSlot(i,v,String(v)))}</div><div className="piece-tray">{shuffle(numberValues).map(v=>dragTile(v,v,"num-"+v))}</div><small>Taşları hedef toplamı oluşturacak şekilde yerleştir.</small><button className="primary-btn" onClick={()=>{if(numberValues.every((v,i)=>placed[i]===v))finish()}}>Toplamı kontrol et</button></div></>}
      {category.id==="strategy"&&<><div className="arcade-instructions"><span className="game-tag">LABİREZDE YOL BUL</span><h3>Başlangıçtan çıkışa ulaş</h3><p>Yeşil başlangıçtan yıldızlı çıkışa yalnızca komşu karelere dokunarak ilerle. Duvarlara giremezsin.</p></div><div className="maze-board">{Array.from({length:25},(_,i)=><button key={i} onClick={()=>moveMaze(i)} className={"maze-cell "+(walls.includes(i)?"wall":path.includes(i)?"path":"")}>{i===0?"🚀":i===goal?"🏁":walls.includes(i)?"":path.includes(i)?"•":""}</button>)}</div><small>İzlenen kare: {path.length} · Hamle: {moves}</small></>}
      {category.id==="codes"&&<><div className="arcade-instructions"><span className="game-tag">ŞİFREYİ ÇÖZ</span><h3>Harfleri doğru sıraya diz</h3><p>Şifreli harf taşlarını çözüm yuvalarına sürükle. Her seviyede daha uzun bir mesaj var.</p></div><div className="category-play-area"><div className="cipher-clue">Şifreli sıra: {cipher.slice().reverse().join(" · ")}. Harfleri ters sıraya çevirerek çöz.</div><div className="game-drop-row">{cipher.map((v,i)=>dropSlot(i,v,v))}</div><div className="piece-tray">{shuffle(cipher).map(v=>dragTile(v,v,"code-"+v))}</div><small>{Object.keys(placed).length}/{cipher.length} harf yerleştirildi</small></div></>}
      {category.id==="spatial"&&<><div className="arcade-instructions"><span className="game-tag">CİSMİ DÖNDÜR</span><h3>Üç boyutlu küpü keşfet</h3><p>Küpü fareyle veya parmağınla tutup döndür. Farklı yüzleri görünür hâle getirerek keşif puanı topla.</p></div><div className="arcade-3d-layout"><div className="arcade-cube-stage touch-cube" onPointerDown={startRotate} onPointerMove={moveRotate} onPointerUp={stopRotate} onPointerCancel={stopRotate}><div className="arcade-cube" style={{transform:"rotateX("+rotation.x+"deg) rotateY("+rotation.y+"deg)"}}><div className="arcade-face front">1</div><div className="arcade-face back">2</div><div className="arcade-face right">3</div><div className="arcade-face left">4</div><div className="arcade-face top">5</div><div className="arcade-face bottom">6</div></div></div><div className="arcade-controls"><b>Küpü farklı yönlere çevir</b><p className="muted">Bu görevde en az {Math.min(3+Math.floor(level/4),8)} döndürme yap.</p><strong>{moves} / {Math.min(3+Math.floor(level/4),8)} hareket</strong><button className="primary-btn" disabled={moves<Math.min(3+Math.floor(level/4),8)} onClick={finish}>Keşfi tamamla</button></div></div></>}
      {category.id==="attention"&&<><div className="arcade-instructions"><span className="game-tag">HEDEF SEMBOLLERİ BUL</span><h3>{attentionTarget} sembollerini yakala</h3><p>Izgaradaki yalnızca hedef sembole dokun. Seviyeler ilerledikçe alan büyür.</p></div><div className="attention-board">{attentionCells.map((v,i)=><button key={i} onClick={()=>toggleFound(i)} className={"attention-cell "+(found.includes(i)?"found":"")}>{found.includes(i)?"✓":v}</button>)}</div><small>Bulunan: {found.length}/{attentionCells.filter(x=>x===attentionTarget).length}</small></>}
      {category.id==="problems"&&<><div className="arcade-instructions"><span className="game-tag">DENGEYİ KUR</span><h3>Terazinin iki tarafını eşitle</h3><p>Ağırlık taşlarını iki kefeye yerleştir. İki taraftaki toplam eşit olduğunda görev tamamlanır.</p></div><div className="balance-play"><div className="balance-pan"><b>SOL KEFE</b><div>{selected.filter(x=>x.side==="L").map(x=><span key={x.id}>{x.value}</span>)}</div><strong>{selected.filter(x=>x.side==="L").reduce((a,x)=>a+x.value,0)}</strong></div><div className="balance-beam">⚖️</div><div className="balance-pan"><b>SAĞ KEFE</b><div>{selected.filter(x=>x.side==="R").map(x=><span key={x.id}>{x.value}</span>)}</div><strong>{selected.filter(x=>x.side==="R").reduce((a,x)=>a+x.value,0)}</strong></div></div><div className="piece-tray">{weightValues.map((v,i)=><button key={i} className="drag-piece" onClick={()=>setSelected(old=>[...old,{id:level+"-"+i,value:v,side:old.some(x=>x.id===level+"-"+i)?"R":"L"}])}>{v} kg · kefeye ekle</button>)}</div><button className="primary-btn" onClick={()=>{const l=selected.filter(x=>x.side==="L").reduce((a,x)=>a+x.value,0),r=selected.filter(x=>x.side==="R").reduce((a,x)=>a+x.value,0);if(l>0&&l===r)finish()}}>Dengeyi kontrol et</button></>}
      {category.id==="arena"&&<><div className="arcade-instructions"><span className="game-tag">ROBOTU HEDEFE GÖTÜR</span><h3>Hamlelerini planla</h3><p>Robotu kare kare ilerlet. Engellerden kaçın ve hedefe ulaş.</p></div><div className="maze-board arena-board">{Array.from({length:25},(_,i)=><button key={i} onClick={()=>moveArena(i)} className={"maze-cell "+(arenaWalls.includes(i)?"wall":selected.includes(i)?"path":"")}>{i===0?"🤖":i===arenaGoal?"💎":arenaWalls.includes(i)?"":selected.includes(i)?"•":""}</button>)}</div><small>Hamle sayısı: {moves}</small></>}
      {category.id==="shapes"&&<><div className="arcade-instructions"><span className="game-tag">KRİSTAL MOZAIĞİNİ KUR</span><h3>Karışık sayı taşlarını doğru sıraya yerleştir</h3><p>Alttaki karışık taşları sürükleyerek oyun tahtasındaki boş hücrelere bırak. Dokunmatik ekranda önce taşı, sonra hedef hücreyi seç. Yanlış yerleştirdiğin taşı tekrar alabilirsin.</p></div><div className="shape-play shape-number-puzzle"><div className="shape-puzzle-meta"><span>MOZAİK TAHTASI</span><b>{Object.keys(placed).filter(k=>placed[k]===Number(k)+1).length} / {shapeCells.length} doğru</b></div><div className="shape-target-grid" style={{"--shape-cols":shapeSize}}>{shapeCells.map((cell,i)=>{const value=placed[i];const correct=value===i+1;return <div key={i} onDragOver={e=>e.preventDefault()} onDrop={()=>acceptShapeTile(i)} onClick={()=>held!==null?acceptShapeTile(i):removeShapeTile(i)} className={"shape-target drop-target "+(value!==undefined?(correct?"correct":"incorrect"):"empty-target")}>{value!==undefined?<><strong>{value}</strong><small>{correct?"✓":"↺"}</small></>:<span>{i+1}</span>}</div>})}</div><div className="shape-puzzle-divider"><span>TAŞ HAVUZU</span><small>Sayıları karışık sırayla yerleştir</small></div><div className="shape-piece-tray">{shapeTiles.filter(v=>!Object.values(placed).includes(v)).map((value,i)=><button draggable key={value} onDragStart={e=>{setHeld(value);e.dataTransfer?.setData("text/plain",String(value))}} onDragEnd={()=>{}} onClick={()=>setHeld(value)} className={"shape-piece piece-color-"+((value-1)%6)+(held===value?" piece-selected":"")}>{value}</button>)}</div><div className="shape-puzzle-footer"><span>{held!==null?`Seçili taş: ${held}`:"Bir sayı taşı seç veya sürükle"}</span><button type="button" onClick={()=>{setPlaced({});setHeld(null);setShapeNotice("Tahtayı temizledin. Taşları yeniden yerleştir.")}}>Tahtayı temizle</button></div>{shapeNotice&&<p className="shape-notice">{shapeNotice}</p>}</div></>}
      {completed?<div className="game-success drag-success"><div><strong>✦ GÖREV BAŞARIYLA TAMAMLANDI</strong><p>{category.name} · Seviye {level} · {clock} sürede {moves} hamle</p></div><div className="earned-stars">{elapsed<=45&&moves<=12?"★★★":elapsed<=90?"★★☆":"★☆☆"}</div><b>+{Math.max(10,100-moves*2-(hintUsed?10:0))} XP</b></div>:<p className="drag-hint">✦ {hintUsed?"İpucunu kullandın. Şimdi kendi stratejini dene.":"Takıldığında akıllı ipucunu açabilirsin."} Her hamle seni ustalığa yaklaştırır.</p>}
      <div className="arcade-actions"><button className="outline-btn" onClick={reset}>Yeniden başla</button><button className="primary-btn" disabled={!completed||level===20} onClick={()=>chooseLevel(level+1)}>Sonraki görev →</button></div>
    </div>
  </section>;
}
function GameWorkshop({onBack}){
  const [mirror,setMirror]=useState([]);
  const [tangram,setTangram]=useState([]);
  const [cubeRotation,setCubeRotation]=useState({x:-24,y:-35});
  const [cubeAnswer,setCubeAnswer]=useState("");
  const [mirrorChecked,setMirrorChecked]=useState(false);
  const [tangramChecked,setTangramChecked]=useState(false);
  const leftPattern=[0,3,5,6];
  const mirrorTarget=leftPattern.map(i=>Math.floor(i/3)*3+(2-i%3));
  const toggleMirror=i=>{setMirror(old=>old.includes(i)?old.filter(x=>x!==i):[...old,i]);setMirrorChecked(false)};
  const addPiece=(piece)=>{setTangram(old=>old.includes(piece)?old.filter(x=>x!==piece):[...old,piece]);setTangramChecked(false)};
  return <div className="game-workshop">
    <div className="workshop-heading"><div><button className="text-btn" onClick={onBack}>← Oyun dünyalarına dön</button><p className="eyebrow">DENE · DÖNDÜR · TASARLA</p><h2>Zihin Atölyesi</h2><p className="muted">Bu oyunlarda sadece cevap seçmiyorsun. Şekillerle oynuyor, parçaları yerleştiriyor ve cisimleri uzayda döndürüyorsun.</p></div><div className="workshop-badge">✦ 3 ETKİLEŞİMLİ OYUN</div></div>
    <section className="panel game-card">
      <div className="game-title"><span className="game-tag two-d">2B OYUN</span><div><h3>Ayna Simetrisi</h3><p>Soldaki şeklin sağ taraftaki aynasını tamamla.</p></div></div>
      <div className="symmetry-board"><div className="symmetry-half"><small>ÖRNEK</small><div className="symmetry-grid">{Array.from({length:9},(_,i)=><div className={leftPattern.includes(i)?"sym-cell filled": "sym-cell"} key={i}/>)}</div></div><div className="mirror-line"><span>AYNA</span></div><div className="symmetry-half"><small>SEN TAMAMLA</small><div className="symmetry-grid">{Array.from({length:9},(_,i)=><button onClick={()=>toggleMirror(i)} className={mirror.includes(i)?"sym-cell filled":"sym-cell"} key={i} aria-label={`Hücre ${i+1}`}/>)}</div></div></div>
      <div className="game-actions"><button className="outline-btn" onClick={()=>{setMirror([]);setMirrorChecked(false)}}>Temizle</button><button className="primary-btn" onClick={()=>setMirrorChecked(true)}>Kontrol et</button></div>
      {mirrorChecked&&<p className={mirror.length===mirrorTarget.length&&mirrorTarget.every(i=>mirror.includes(i))?"game-success":"game-hint"}>{mirror.length===mirrorTarget.length&&mirrorTarget.every(i=>mirror.includes(i))?"Harika! Ayna görüntüsünü doğru tamamladın. 🎉":"Henüz tam değil. Aynaya göre sağ ve sol hücrelerin aynı hizaya gelmesine dikkat et."}</p>}
    </section>
    <section className="panel game-card">
      <div className="game-title"><span className="game-tag two-d">2B OYUN</span><div><h3>Tangram Tasarımcısı</h3><p>Bir kare oluşturmak için doğru tangram parçalarını seç.</p></div></div>
      <div className="tangram-play"><div className="tangram-target"><svg viewBox="0 0 200 200" role="img" aria-label="Kare hedefi"><path d="M20 20H180V180H20Z" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="7 6"/><path d="M20 20L180 180L20 180Z" fill="#827cf0" opacity=".18"/><path d="M20 20L180 20L180 180Z" fill="#46bdc2" opacity=".18"/></svg><span>HEDEF: KARE</span></div><div className="tangram-pieces"><p>Parçaları seçerek tahtaya ekle:</p><div className="piece-options"><button className={tangram.includes("large")?"piece selected":"piece"} onClick={()=>addPiece("large")}><svg viewBox="0 0 70 60"><path d="M5 55L65 55L5 5Z"/></svg><small>Büyük üçgen</small></button><button className={tangram.includes("small")?"piece selected":"piece"} onClick={()=>addPiece("small")}><svg viewBox="0 0 70 60"><path d="M10 50L60 50L10 10Z"/></svg><small>Küçük üçgen</small></button><button className={tangram.includes("square")?"piece selected":"piece"} onClick={()=>addPiece("square")}><svg viewBox="0 0 70 60"><path d="M15 10H55V50H15Z"/></svg><small>Kare</small></button><button className={tangram.includes("para")?"piece selected":"piece"} onClick={()=>addPiece("para")}><svg viewBox="0 0 70 60"><path d="M25 10H65L45 50H5Z"/></svg><small>Paralelkenar</small></button></div><div className="placed-pieces">{tangram.length? tangram.map(p=><span key={p}>{({large:"Büyük üçgen",small:"Küçük üçgen",square:"Kare",para:"Paralelkenar"})[p]}</span>):<small>Henüz parça seçmedin.</small>}</div></div></div>
      <div className="game-actions"><button className="outline-btn" onClick={()=>{setTangram([]);setTangramChecked(false)}}>Sıfırla</button><button className="primary-btn" onClick={()=>setTangramChecked(true)}>Kontrol et</button></div>
      {tangramChecked&&<p className={["large","small","square","para"].every(p=>tangram.includes(p))?"game-success":"game-hint"}>{["large","small","square","para"].every(p=>tangram.includes(p))?"Güzel takım! Dört farklı geometrik parçayı bir araya getirdin.":"Hedef kareyi oluşturmak için büyük üçgen, küçük üçgen, kare ve paralelkenar parçalarını keşfet."}</p>}
    </section>
    <section className="panel game-card">
      <div className="game-title"><span className="game-tag three-d">3B OYUN</span><div><h3>3 Boyutlu Küp Laboratuvarı</h3><p>Küpü döndür, yüzlerini incele ve soruyu cevapla.</p></div></div>
      <div className="cube-lab"><div className="cube-stage"><div className="cube" style={{transform:`rotateX(${cubeRotation.x}deg) rotateY(${cubeRotation.y}deg)`}}><div className="cube-face front">1</div><div className="cube-face back">2</div><div className="cube-face right">3</div><div className="cube-face left">4</div><div className="cube-face top">5</div><div className="cube-face bottom">6</div></div></div><div className="cube-controls"><strong>Küpü döndür</strong><div><button className="outline-btn" onClick={()=>setCubeRotation(r=>({...r,y:r.y-25}))}>↶ Sola</button><button className="outline-btn" onClick={()=>setCubeRotation(r=>({...r,y:r.y+25}))}>Sağa ↷</button></div><div><button className="outline-btn" onClick={()=>setCubeRotation(r=>({...r,x:r.x-25}))}>Yukarı ↟</button><button className="outline-btn" onClick={()=>setCubeRotation(r=>({...r,x:r.x+25}))}>Aşağı ↡</button></div><button className="text-btn" onClick={()=>setCubeRotation({x:-24,y:-35})}>Başlangıç konumuna dön</button></div></div>
      <div className="cube-question"><strong>Bir küpün toplam kaç yüzü vardır?</strong><div className="cube-answers">{["4","6","8","12"].map(v=><button key={v} onClick={()=>setCubeAnswer(v)} className={cubeAnswer===v?"selected":""}>{v}</button>)}</div>{cubeAnswer&&<p className={cubeAnswer==="6"?"game-success":"game-hint"}>{cubeAnswer==="6"?"Doğru! Küpün 6 kare yüzü vardır. 🌟":"Tekrar düşün: Küpün üst, alt, ön, arka, sağ ve sol yüzlerini say."}</p>}</div>
    </section>
  </div>;
}

function Metric({icon:Icon,label,value,color}){return <div className="metric-card"><div className={`metric-icon ${color}`}><Icon/></div><div><strong>{value}</strong><span>{label}</span></div></div>}
createRoot(document.getElementById("root")).render(<App/>);