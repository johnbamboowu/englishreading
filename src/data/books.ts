// 绘本数据：Tian Tian, a Giant Panda (Reading A-Z Level I)

export interface Question {
  id: string;
  question: string;       // 英文问题
  answerKeywords: string[]; // 关键词列表（任一匹配即正确）
  chineseHint: string;    // 中文提示（帮助孩子理解）
}

export interface BookPage {
  pageNumber: number;
  text: string;           // 该页英文文字
  chineseText: string;    // 该页中文翻译
}

export interface Book {
  slug: string;
  title: string;
  level: string;
  description: string;
  pages: BookPage[];
  questions: Question[];
}

export const tianTianBook: Book = {
  slug: "tian-tian",
  title: "Tian Tian, a Giant Panda",
  level: "Level I",
  description: "Meet Tian Tian, a giant panda who lives at the National Zoo. Learn about where he came from and what he likes to eat.",
  pages: [
    {
      pageNumber: 1,
      text: "Tian Tian is a giant panda. He is a bear.",
      chineseText: "Tian Tian 是一只大熊猫。他是一只熊。",
    },
    {
      pageNumber: 2,
      text: "Tian Tian was born in China.",
      chineseText: "Tian Tian 出生在中国。",
    },
    {
      pageNumber: 3,
      text: "He came to the United States. He lives in a zoo.",
      chineseText: "他来到了美国。他住在动物园里。",
    },
    {
      pageNumber: 4,
      text: "Giant pandas eat bamboo. Tian Tian eats bamboo too.",
      chineseText: "大熊猫吃竹子。Tian Tian 也吃竹子。",
    },
    {
      pageNumber: 5,
      text: "Tian Tian weighs 275 pounds. He is very heavy!",
      chineseText: "Tian Tian 重 275 磅。他很重！",
    },
    {
      pageNumber: 6,
      text: "In 2005, Tian Tian became a father.",
      chineseText: "2005 年，Tian Tian 当了爸爸。",
    },
    {
      pageNumber: 7,
      text: "Giant pandas are in danger. People are cutting down the forests where they live.",
      chineseText: "大熊猫濒临危险。人们正在砍伐他们居住的森林。",
    },
    {
      pageNumber: 8,
      text: "Without forests, there is no bamboo for pandas to eat.",
      chineseText: "没有森林，就没有竹子给熊猫吃。",
    },
    {
      pageNumber: 9,
      text: "People are helping giant pandas. They are planting bamboo and protecting the forests.",
      chineseText: "人们正在帮助大熊猫，种竹子、保护森林。",
    },
    {
      pageNumber: 10,
      text: "Tian Tian is safe at the zoo. He has plenty of bamboo to eat.",
      chineseText: "Tian Tian 在动物园里很安全，有充足的竹子吃。",
    },
    {
      pageNumber: 11,
      text: "Maybe one day, giant pandas will be safe in the wild too.",
      chineseText: "也许有一天，野生大熊猫也会安全。",
    },
    {
      pageNumber: 12,
      text: "Tian Tian is a special bear. He helps people learn about giant pandas.",
      chineseText: "Tian Tian 是一只特别的熊，帮助人们了解大熊猫。",
    },
    {
      pageNumber: 13,
      text: "The End",
      chineseText: "完",
    },
  ],
  questions: [
    {
      id: "q1",
      question: "What is Tian Tian?",
      answerKeywords: ["panda", "bear", "giant panda"],
      chineseHint: "Tian Tian 是什么动物？",
    },
    {
      id: "q2",
      question: "Where was Tian Tian born?",
      answerKeywords: ["China"],
      chineseHint: "Tian Tian 出生在哪里？",
    },
    {
      id: "q3",
      question: "Where does Tian Tian live now?",
      answerKeywords: ["zoo", "United States"],
      chineseHint: "Tian Tian 现在住在哪里？",
    },
    {
      id: "q4",
      question: "What do giant pandas eat?",
      answerKeywords: ["bamboo"],
      chineseHint: "大熊猫吃什么？",
    },
    {
      id: "q5",
      question: "How much does Tian Tian weigh?",
      answerKeywords: ["275", "two hundred seventy-five"],
      chineseHint: "Tian Tian 有多重？",
    },
    {
      id: "q6",
      question: "What happened in 2005?",
      answerKeywords: ["father", "dad", "baby"],
      chineseHint: "2005 年发生了什么？",
    },
    {
      id: "q7",
      question: "Why are giant pandas in danger?",
      answerKeywords: ["forest", "cutting", "bamboo"],
      chineseHint: "大熊猫为什么濒危？",
    },
  ],
};

export const books: Book[] = [tianTianBook];