import type { Locale } from "../i18n/locale";
import type { Book } from "./books";
import type { Opinion, Section } from "./note";
import type { Ref, Verse } from "./refs";

export type TocChapter = {
  number: number;
  title: string;
};

export type TocBook = {
  book: Book;
  chapters: TocChapter[];
};

/** What every page needs: the list of books and chapters it may link to. */
export type Toc = {
  books: TocBook[];
};

export type ChapterLink = {
  book: Book;
  number: number;
  title: string;
};

export type ChapterView = {
  book: Book;
  number: number;
  title: string;
  verses: Verse[];
  sections: Section[];
  opinions: Opinion[];
  /** May sit in another book: the reading order runs on across books. */
  prev: ChapterLink | null;
  next: ChapterLink | null;
};

export type Content = {
  locale: Locale;
  toc(): TocBook[];
  chapter(args: { slug: string; number: number }): ChapterView | null;
  lookup(args: { text: string; book?: Book }): Ref;
};
