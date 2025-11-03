export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  profilePhoto?: string;
  role: 'user' | 'admin';
  createdAt: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  coverImage: string;
  synopsis: string;
  content: string;
  preview: string;
  price: number;
  category: string;
  year: number;
  createdAt: string;
}

export interface Rental {
  id: string;
  userId: string;
  bookId: string;
  startDate: string;
  endDate: string;
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  paymentProof?: string;
  rentalDays: number;
  totalPrice: number;
  createdAt: string;
}

const STORAGE_KEYS = {
  USERS: 'library_users',
  BOOKS: 'library_books',
  RENTALS: 'library_rentals',
  CURRENT_USER: 'library_current_user',
};

export const storage = {
  getUsers(): User[] {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(STORAGE_KEYS.USERS);
    return data ? JSON.parse(data) : [];
  },

  saveUsers(users: User[]): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  },

  addUser(user: User): void {
    const users = this.getUsers();
    users.push(user);
    this.saveUsers(users);
  },

  updateUser(userId: string, updates: Partial<User>): void {
    const users = this.getUsers();
    const index = users.findIndex((u) => u.id === userId);
    if (index !== -1) {
      users[index] = { ...users[index], ...updates };
      this.saveUsers(users);
    }
  },

  deleteUser(userId: string): void {
    const users = this.getUsers().filter((u) => u.id !== userId);
    this.saveUsers(users);
  },

  getBooks(): Book[] {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(STORAGE_KEYS.BOOKS);
    return data ? JSON.parse(data) : [];
  },

  saveBooks(books: Book[]): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.BOOKS, JSON.stringify(books));
  },

  addBook(book: Book): void {
    const books = this.getBooks();
    books.push(book);
    this.saveBooks(books);
  },

  updateBook(bookId: string, updates: Partial<Book>): void {
    const books = this.getBooks();
    const index = books.findIndex((b) => b.id === bookId);
    if (index !== -1) {
      books[index] = { ...books[index], ...updates };
      this.saveBooks(books);
    }
  },

  deleteBook(bookId: string): void {
    const books = this.getBooks().filter((b) => b.id !== bookId);
    this.saveBooks(books);
  },

  getRentals(): Rental[] {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(STORAGE_KEYS.RENTALS);
    return data ? JSON.parse(data) : [];
  },

  saveRentals(rentals: Rental[]): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.RENTALS, JSON.stringify(rentals));
  },

  addRental(rental: Rental): void {
    const rentals = this.getRentals();
    rentals.push(rental);
    this.saveRentals(rentals);
  },

  updateRental(rentalId: string, updates: Partial<Rental>): void {
    const rentals = this.getRentals();
    const index = rentals.findIndex((r) => r.id === rentalId);
    if (index !== -1) {
      rentals[index] = { ...rentals[index], ...updates };
      this.saveRentals(rentals);
    }
  },

  deleteRental(rentalId: string): void {
    const rentals = this.getRentals().filter((r) => r.id !== rentalId);
    this.saveRentals(rentals);
  },

  getCurrentUser(): User | null {
    if (typeof window === 'undefined') return null;
    const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return data ? JSON.parse(data) : null;
  },

  setCurrentUser(user: User | null): void {
    if (typeof window === 'undefined') return;
    if (user) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  },

  initializeData(): void {
    if (typeof window === 'undefined') return;

    const users = this.getUsers();
    if (users.length === 0) {
      this.addUser({
        id: 'admin-1',
        name: 'Admin',
        email: 'admin@library.com',
        password: 'admin123',
        role: 'admin',
        createdAt: new Date().toISOString(),
      });
    }

    const books = this.getBooks();
    if (books.length === 0) {
      const sampleBooks: Book[] = [
        {
          id: 'book-1',
          title: 'The Great Adventure',
          author: 'John Smith',
          coverImage: 'https://images.pexels.com/photos/1290141/pexels-photo-1290141.jpeg?auto=compress&cs=tinysrgb&w=400',
          synopsis: 'An epic journey through uncharted lands filled with mystery and wonder. Follow the protagonist as they discover ancient secrets.',
          preview: 'Chapter 1: The Beginning\n\nThe morning sun rose over the distant mountains, casting long shadows across the valley. Our hero stood at the edge of the cliff, contemplating the journey ahead. Little did they know that this day would change everything...',
          content: 'Chapter 1: The Beginning\n\nThe morning sun rose over the distant mountains, casting long shadows across the valley. Our hero stood at the edge of the cliff, contemplating the journey ahead. Little did they know that this day would change everything...\n\nChapter 2: The First Step\n\nWith determination in their heart, they took the first step down the treacherous path. The journey had begun, and there was no turning back now. Each step brought new challenges and discoveries.\n\nChapter 3: Unexpected Allies\n\nIn the dense forest, they met a mysterious stranger who would become their closest companion. Together, they faced dangers that neither could have overcome alone.\n\nChapter 4: The Ancient Temple\n\nThe ruins stood before them, magnificent even in decay. Within these walls lay the answers they sought, but also dangers beyond imagination.\n\nChapter 5: The Final Battle\n\nAs the sun set on the final day, they faced their greatest challenge. Victory seemed impossible, but they had come too far to give up now.',
          price: 50000,
          category: 'Adventure',
          year: 2023,
          createdAt: new Date().toISOString(),
        },
        {
          id: 'book-2',
          title: 'Digital Future',
          author: 'Sarah Johnson',
          coverImage: 'https://images.pexels.com/photos/256514/pexels-photo-256514.jpeg?auto=compress&cs=tinysrgb&w=400',
          synopsis: 'A comprehensive guide to understanding the technological revolution and its impact on society in the 21st century.',
          preview: 'Introduction\n\nWe stand at the precipice of a new era. Technology has advanced at an unprecedented pace, reshaping every aspect of our lives. This book explores the profound changes ahead...',
          content: 'Introduction\n\nWe stand at the precipice of a new era. Technology has advanced at an unprecedented pace, reshaping every aspect of our lives. This book explores the profound changes ahead...\n\nChapter 1: The Digital Revolution\n\nThe transformation began decades ago, but its true impact is only now becoming clear. We examine the key innovations that have brought us to this point.\n\nChapter 2: Artificial Intelligence\n\nAI is no longer science fiction. It is reshaping industries, changing how we work, and raising important ethical questions about the future of humanity.\n\nChapter 3: The Connected World\n\nThe Internet of Things has created a web of interconnected devices that spans the globe. We explore the implications of this unprecedented connectivity.\n\nChapter 4: Challenges and Opportunities\n\nWith great technological power comes great responsibility. We must navigate the challenges while embracing the opportunities that lie ahead.',
          price: 75000,
          category: 'Technology',
          year: 2024,
          createdAt: new Date().toISOString(),
        },
        {
          id: 'book-3',
          title: 'Culinary Masterpieces',
          author: 'Chef Marco Rossi',
          coverImage: 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=400',
          synopsis: 'Discover the art of fine dining with recipes and techniques from a Michelin-starred chef.',
          preview: 'Foreword\n\nCooking is more than just preparing food; it is an art form that engages all the senses. In this book, I share the secrets that have made my restaurant a destination for food lovers worldwide...',
          content: 'Foreword\n\nCooking is more than just preparing food; it is an art form that engages all the senses. In this book, I share the secrets that have made my restaurant a destination for food lovers worldwide...\n\nChapter 1: The Foundations\n\nEvery great dish begins with quality ingredients and proper technique. We start with the basics that every aspiring chef must master.\n\nChapter 2: Appetizers That Impress\n\nThe first course sets the tone for the entire meal. Learn to create stunning appetizers that will delight your guests.\n\nChapter 3: Main Course Excellence\n\nFrom perfectly cooked proteins to innovative vegetable preparations, discover the techniques that elevate simple ingredients into extraordinary dishes.\n\nChapter 4: The Art of Dessert\n\nWe end on a sweet note, exploring the delicate balance of flavors and textures that make desserts memorable.',
          price: 60000,
          category: 'Cooking',
          year: 2023,
          createdAt: new Date().toISOString(),
        },
        {
          id: 'book-4',
          title: 'Mindfulness Journey',
          author: 'Dr. Emily Chen',
          coverImage: 'https://images.pexels.com/photos/1051838/pexels-photo-1051838.jpeg?auto=compress&cs=tinysrgb&w=400',
          synopsis: 'A practical guide to meditation and mindfulness for modern living, helping you find peace in a chaotic world.',
          preview: 'Introduction: Finding Your Center\n\nIn our fast-paced world, finding moments of peace can seem impossible. Yet mindfulness offers a path to tranquility that is always available to us...',
          content: 'Introduction: Finding Your Center\n\nIn our fast-paced world, finding moments of peace can seem impossible. Yet mindfulness offers a path to tranquility that is always available to us...\n\nChapter 1: What Is Mindfulness?\n\nMindfulness is the practice of being fully present in the moment, aware of where we are and what we are doing, without being overly reactive or overwhelmed.\n\nChapter 2: Beginning Your Practice\n\nStarting a mindfulness practice is simpler than you might think. We explore basic meditation techniques that anyone can learn.\n\nChapter 3: Mindfulness in Daily Life\n\nYou do not need to sit on a cushion to practice mindfulness. Learn to bring awareness to everyday activities.\n\nChapter 4: Overcoming Obstacles\n\nEvery practitioner faces challenges. We address common difficulties and provide solutions to help you maintain your practice.',
          price: 45000,
          category: 'Self-Help',
          year: 2024,
          createdAt: new Date().toISOString(),
        },
      ];

      sampleBooks.forEach((book) => this.addBook(book));
    }
  },
};
