// store/useBookStore.ts
import { create } from 'zustand';

// Interface pour un livre
export interface Book {
    id: string;
    title: string;
    author: string;
    coverUrl: string;
    language: string;
    totalPages: number;
    currentPage: number;
    status: 'en-cours' | 'termine' | 'pas-commence' | 'abandonne';
    lastReadDate?: Date;
    description?: string;
}

// Interface du store
interface BookStore {
    books: Book[];
    addBook: (book: Omit<Book, 'id'>) => void;
    updateBook: (id: string, updates: Partial<Book>) => void;
    deleteBook: (id: string) => void;
    updateProgress: (id: string, currentPage: number) => void;
    getBookById: (id: string) => Book | undefined;
    getBooksByStatus: (status: Book['status']) => Book[];
    getReadingProgress: (id: string) => number;
}

// Données de démonstration
const DEMO_BOOKS: Book[] = [
    {
        id: '1',
        title: 'Le Petit Prince',
        author: 'Antoine de Saint-Exupéry',
        coverUrl: 'https://placehold.co/100x150/1a365d/ffffff?text=Le+Petit+Prince',
        language: 'Français',
        totalPages: 96,
        currentPage: 45,
        status: 'en-cours',
        lastReadDate: new Date('2026-06-14'),
        description: 'Un classique de la littérature française.'
    },
    {
        id: '2',
        title: 'La Nuit des Temps',
        author: 'René Barjavel',
        coverUrl: 'https://placehold.co/100x150/2d3748/ffffff?text=La+Nuit+des+Temps',
        language: 'Français',
        totalPages: 280,
        currentPage: 280,
        status: 'termine',
        lastReadDate: new Date('2026-06-10'),
        description: 'Un roman de science-fiction incontournable.'
    },
    {
        id: '3',
        title: 'The Silent Patient',
        author: 'Alex Michaelides',
        coverUrl: 'https://placehold.co/100x150/1a202c/ffffff?text=The+Silent+Patient',
        language: 'Anglais',
        totalPages: 336,
        currentPage: 0,
        status: 'pas-commence',
        description: 'Un thriller psychologique captivant.'
    },
    {
        id: '4',
        title: 'L\'Étranger',
        author: 'Albert Camus',
        coverUrl: 'https://placehold.co/100x150/4a5568/ffffff?text=L%27Étranger',
        language: 'Français',
        totalPages: 123,
        currentPage: 78,
        status: 'en-cours',
        lastReadDate: new Date('2026-06-13'),
        description: 'Un roman philosophique majeur.'
    },
    {
        id: '5',
        title: 'Marrakech: A History in Blue & Gold',
        author: 'Dr. Youssef El-Fassi',
        coverUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB0owqsTljhIuSkscut3DVgEvEhAyofxF4UFtm0TIHE4oIlKUn1PgZ8KU-FHDGkq7Mw0nzCXj2jX-1Uw4KYo6hPxHpsXQH6QeSsN39sUTMLnJgTCHwqTPj5FPsAR0R0SUfYygXR8RaKcRy7ZNQI4n0HdoN0AbdRIN66uMqvI3S3CcKJ4T_Ya_ndy6oeAiyfTaLaUjo8uzG0lD8SPpeH2d8afOsnTKsLnpj3lK_AgIaPk1Rl2MuEfSYCr58gT8QeV0iHCjBUXoGwl9dW',
        language: 'Anglais',
        totalPages: 320,
        currentPage: 218,
        status: 'en-cours',
        lastReadDate: new Date('2026-06-15'),
        description: 'A rich historical account of Marrakech.'
    },
    {
        id: '6',
        title: 'الحياة السعيدة',
        author: 'عبد الله العروي',
        coverUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCY8ckZSGtlXBvTU9lHe0qOxHCbTvu3UmQE0nWafpA0zix2UuF6CMe58wel2TXKPJD9rmO2IH4DC1ot0HiGVteHuuTwoDzHKnE-_-mzUyxYT9KVcx1LSlLdAx_NlbCY3uxupZKNxzo76ganNuLkguVRCdDMatmGZZ5R1iZ6Q8wvlWncAedIpvz-vBOp-qI3PfeSqJy-bYc0Eav2aXPqiTv6oEc8dCWHjVTv2O4LezcMeOjguWV_qOWdmuDoCJJHSAGytkk8JGTDoWqT',
        language: 'Arabe',
        totalPages: 150,
        currentPage: 150,
        status: 'termine',
        lastReadDate: new Date('2026-06-12'),
        description: 'كتاب يبحث في مفهوم الحياة السعيدة.'
    }
];

// Création du store
export const useBookStore = create<BookStore>((set, get) => ({
    books: DEMO_BOOKS,

    // Ajouter un livre
    addBook: (bookData) =>
        set((state) => ({
            books: [
                ...state.books,
                {
                    ...bookData,
                    id: Date.now().toString(), // Génération d'un ID unique
                    currentPage: 0,
                    status: 'pas-commence',
                    lastReadDate: new Date()
                }
            ]
        })),

    // Mettre à jour un livre
    updateBook: (id, updates) =>
        set((state) => ({
            books: state.books.map((book) =>
                book.id === id ? { ...book, ...updates } : book
            )
        })),

    // Supprimer un livre
    deleteBook: (id) =>
        set((state) => ({
            books: state.books.filter((book) => book.id !== id)
        })),

    // Mettre à jour la progression de lecture
    updateProgress: (id, currentPage) =>
        set((state) => {
            const book = state.books.find((b) => b.id === id);
            if (!book) return state;

            // Calculer le nouveau statut basé sur la progression
            let newStatus: Book['status'] = book.status;
            if (currentPage >= book.totalPages) {
                newStatus = 'termine';
            } else if (currentPage > 0) {
                newStatus = 'en-cours';
            }

            return {
                books: state.books.map((b) =>
                    b.id === id
                        ? {
                            ...b,
                            currentPage,
                            status: newStatus,
                            lastReadDate: new Date()
                        }
                        : b
                )
            };
        }),

    // Obtenir un livre par son ID
    getBookById: (id) => {
        return get().books.find((book) => book.id === id);
    },

    // Obtenir les livres par statut
    getBooksByStatus: (status) => {
        return get().books.filter((book) => book.status === status);
    },

    // Calculer le pourcentage de progression
    getReadingProgress: (id) => {
        const book = get().books.find((b) => b.id === id);
        if (!book) return 0;
        return Math.min((book.currentPage / book.totalPages) * 100, 100);
    }
}));