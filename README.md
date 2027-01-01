# প্রস্তুতি — সরকারি চাকরির লেসন কোর্স

বাংলাদেশের সরকারি চাকরির সাধারণ প্রস্তুতির জন্য ছোট, স্বয়ংসম্পূর্ণ static web app। বাংলায় ২১টি ধারাবাহিক লেসন, উদাহরণসহ ব্যাখ্যা, প্রতিটি লেসনে কুইজ, আর browser-এ local progress save আছে।

## চালানো

`index.html` সরাসরি browser-এ খোলা যায়। অথবা project folder-এ `npx serve .` চালাও। কোনো build step বা runtime API নেই।

## অগ্রগতি

শেষ করা লেসন ও কুইজের নম্বর `localStorage`-এ থাকে। এটি একই browser/profile-এ পাওয়া যাবে; account sync বা cloud backup নেই। Footer-এর “অগ্রগতি মুছুন” control দিয়ে local data reset করা যায়।

## LiveMCQ reference

বিষয় ও topic grouping সাজাতে LiveMCQ-এর public [৯ম–২০তম গ্রেড গাইড](https://web.livemcq.com/grade-9-20) এবং [Topic Guru পরিচিতি](https://web.livemcq.com/features/topic-guru) দেখা হয়েছে। তাদের app-এর Topic Guru-তে ১৪তম–২০তম গ্রেড প্রস্তুতি এবং গণিতের পাটিগণিত, বীজগণিত, জ্যামিতি; English Language-এর Parts of Speech, Tense, Vocabulary ও sentence topics দেখা যায়। প্রতিটি লেসনের ব্যাখ্যা, উদাহরণ ও quiz এই project-এর জন্য নিজস্বভাবে লেখা; LiveMCQ-এর প্রশ্ন বা ব্যাখ্যা bulk-import করা হয়নি। Topic Guru-তে সব question-এর প্রকাশ্য download/API export এই কাজে পাওয়া যায়নি।

পদের বিজ্ঞপ্তিভেদে syllabus আলাদা হয়। এই common course-কে নির্দিষ্ট নিয়োগ বিজ্ঞপ্তির official syllabus হিসেবে ধরে নিও না।
