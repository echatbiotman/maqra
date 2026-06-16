import React from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, SafeAreaView, Platform, StatusBar, Modal, TextInput, Alert } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import Svg, { Circle, Text as SvgText } from 'react-native-svg';
import { theme } from '../lib/theme';
import { useBookStore } from '../store/useBookStore';

export default function HomeScreenUI() {
  const { books, addBook, updateProgress } = useBookStore();
  const [activeFilter, setActiveFilter] = React.useState<'all' | 'en-cours' | 'termine' | 'pas-commence'>('all');

  // Modal Add Book State
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);
  const [newTitle, setNewTitle] = React.useState('');
  const [newAuthor, setNewAuthor] = React.useState('');
  const [newTotalPages, setNewTotalPages] = React.useState('');
  const [newCoverUrl, setNewCoverUrl] = React.useState('');
  const [newLanguage, setNewLanguage] = React.useState('Français');
  const [newDescription, setNewDescription] = React.useState('');

  // Modal Update Progress State
  const [selectedBookId, setSelectedBookId] = React.useState<string | null>(null);
  const [isProgressModalOpen, setIsProgressModalOpen] = React.useState(false);
  const [progressPage, setProgressPage] = React.useState('');

  const selectedBook = React.useMemo(() => {
    return books.find(b => b.id === selectedBookId);
  }, [books, selectedBookId]);

  React.useEffect(() => {
    if (selectedBook) {
      setProgressPage(selectedBook.currentPage.toString());
    }
  }, [selectedBook]);

  const handleAddBook = () => {
    if (!newTitle.trim() || !newAuthor.trim() || !newTotalPages.trim()) {
      Alert.alert('Champs requis', 'Veuillez remplir les champs obligatoires (Titre, Auteur, Total de pages).');
      return;
    }
    const totalPagesNum = parseInt(newTotalPages, 10);
    if (isNaN(totalPagesNum) || totalPagesNum <= 0) {
      Alert.alert('Erreur', 'Le nombre total de pages doit être un nombre supérieur à 0.');
      return;
    }

    const coverUrl = newCoverUrl.trim() || `https://placehold.co/100x150/4734c3/ffffff?text=${encodeURIComponent(newTitle)}`;

    addBook({
      title: newTitle.trim(),
      author: newAuthor.trim(),
      coverUrl,
      language: newLanguage,
      totalPages: totalPagesNum,
      currentPage: 0,
      status: 'pas-commence',
      description: newDescription.trim() || undefined,
    });

    // Reset state & close
    setNewTitle('');
    setNewAuthor('');
    setNewTotalPages('');
    setNewCoverUrl('');
    setNewLanguage('Français');
    setNewDescription('');
    setIsAddModalOpen(false);
  };

  const handleUpdateProgress = () => {
    if (!selectedBook) return;
    const pageNum = parseInt(progressPage, 10);
    if (isNaN(pageNum) || pageNum < 0 || pageNum > selectedBook.totalPages) {
      Alert.alert('Erreur', `La page actuelle doit être comprise entre 0 et ${selectedBook.totalPages}.`);
      return;
    }

    updateProgress(selectedBook.id, pageNum);
    setIsProgressModalOpen(false);
    setSelectedBookId(null);
  };

  const stats = React.useMemo(() => {
    const totalBooks = books.length;
    const totalPagesRead = books.reduce((sum, b) => sum + b.currentPage, 0);
    
    const formattedPages = totalPagesRead >= 1000 
      ? `${(totalPagesRead / 1000).toFixed(1)}k`
      : totalPagesRead.toString();

    const completedCount = books.filter(b => b.status === 'termine').length;

    const now = new Date();
    const readThisMonth = books.filter(b => {
      if (!b.lastReadDate) return false;
      const d = new Date(b.lastReadDate);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length;

    const targetGoal = 20;
    const goalPercentage = completedCount > 0 ? Math.round((completedCount / targetGoal) * 100) : 0;

    return {
      totalBooks,
      formattedPages,
      readThisMonth,
      goalPercentage,
      completedCount,
      targetGoal
    };
  }, [books]);

  const filteredBooks = React.useMemo(() => {
    if (activeFilter === 'all') return books;
    return books.filter(b => b.status === activeFilter);
  }, [books, activeFilter]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.headerLeft}>
            <MaterialIcons name="menu-book" size={28} color={theme.colors.primary} />
            <Text style={styles.headerTitle}>Maqra</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.searchButton}>
            <MaterialIcons name="search" size={24} color={theme.colors.onSurfaceVariant} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* GOAL SECTION */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Mon Voyage de Lecture</Text>
            <View style={styles.goalCard}>
              <View style={styles.goalInfo}>
                <Text style={styles.goalLabel}>OBJECTIF ANNUEL</Text>
                <Text style={styles.goalValue}>{stats.goalPercentage}% <Text style={styles.goalValueSub}>Atteint</Text></Text>
                <Text style={styles.goalQuote}>"La lecture est une amitié." — Marcel Proust</Text>
              </View>
              <View style={styles.goalProgressContainer}>
                <Svg height="100" width="100" viewBox="0 0 200 200">
                  <Circle cx="100" cy="100" r="80" stroke={theme.colors.surfaceContainerHigh} strokeWidth="15" fill="none" />
                  <Circle 
                    cx="100" 
                    cy="100" 
                    r="80" 
                    stroke={theme.colors.primaryContainer} 
                    strokeWidth="15" 
                    fill="none" 
                    strokeDasharray="502.6" 
                    strokeDashoffset={502.6 * (1 - Math.min(stats.goalPercentage, 100) / 100)} 
                    strokeLinecap="round" 
                    transform="rotate(-90 100 100)" 
                  />
                  <SvgText fill={theme.colors.onSurface} fontSize="28" fontWeight="bold" textAnchor="middle" x="100" y="95">
                    {stats.goalPercentage}%
                  </SvgText>
                  <SvgText fill={theme.colors.onSurfaceVariant} fontSize="12" textAnchor="middle" x="100" y="125">
                    Objectif : {stats.completedCount}/{stats.targetGoal}
                  </SvgText>
                </Svg>
              </View>
            </View>
          </View>

          {/* STATS GRID */}
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <MaterialIcons name="auto-stories" size={24} color={theme.colors.primary} style={styles.statIcon} />
              <Text style={styles.statValue}>{stats.totalBooks}</Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>
            <View style={styles.statCard}>
              <MaterialIcons name="menu-book" size={24} color={theme.colors.tertiary} style={styles.statIcon} />
              <Text style={styles.statValue}>{stats.formattedPages}</Text>
              <Text style={styles.statLabel}>Pages</Text>
            </View>
            <View style={styles.statCard}>
              <MaterialIcons name="calendar-today" size={24} color={theme.colors.secondary} style={styles.statIcon} />
              <Text style={styles.statValue}>{stats.readThisMonth}</Text>
              <Text style={styles.statLabel}>Ce mois</Text>
            </View>
          </View>

          {/* LIBRARY SECTION */}
          <View style={styles.libraryHeader}>
            <Text style={styles.sectionTitle}>Ma Bibliothèque</Text>
            <View style={styles.libraryActions}>
              <TouchableOpacity><MaterialIcons name="filter-list" size={24} color={theme.colors.primary} /></TouchableOpacity>
              <TouchableOpacity style={{marginLeft: 8}}><MaterialIcons name="sort" size={24} color={theme.colors.primary} /></TouchableOpacity>
            </View>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersScroll} contentContainerStyle={styles.filtersContainer}>
            <TouchableOpacity 
              style={[styles.filterBtn, activeFilter === 'all' && styles.filterBtnActive]}
              onPress={() => setActiveFilter('all')}
            >
              <Text style={[styles.filterText, activeFilter === 'all' && styles.filterTextActive]}>Tous</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.filterBtn, activeFilter === 'en-cours' && styles.filterBtnActive]}
              onPress={() => setActiveFilter('en-cours')}
            >
              <Text style={[styles.filterText, activeFilter === 'en-cours' && styles.filterTextActive]}>En cours</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.filterBtn, activeFilter === 'termine' && styles.filterBtnActive]}
              onPress={() => setActiveFilter('termine')}
            >
              <Text style={[styles.filterText, activeFilter === 'termine' && styles.filterTextActive]}>Terminés</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.filterBtn, activeFilter === 'pas-commence' && styles.filterBtnActive]}
              onPress={() => setActiveFilter('pas-commence')}
            >
              <Text style={[styles.filterText, activeFilter === 'pas-commence' && styles.filterTextActive]}>Pas commencés</Text>
            </TouchableOpacity>
          </ScrollView>

          {/* BOOK LIST */}
          <View style={styles.bookList}>
            {filteredBooks.map((book) => {
              const isRtl = book.language === 'Arabe' || book.language === 'AR' || /[\u0600-\u06FF]/.test(book.title);
              const progress = Math.min((book.currentPage / book.totalPages) * 100, 100);
              const langCode = book.language.toLowerCase().startsWith('fr') ? 'FR' : book.language.toLowerCase().startsWith('ar') ? 'AR' : 'EN';
              const badgeStyle = langCode === 'AR' ? styles.langBadgeAR : styles.langBadgeEN;
              const badgeTextStyle = langCode === 'AR' ? styles.langBadgeTextAR : styles.langBadgeTextEN;

              return (
                <TouchableOpacity 
                  key={book.id} 
                  style={[styles.bookCard, isRtl && { flexDirection: 'row-reverse' }]}
                  onPress={() => {
                    setSelectedBookId(book.id);
                    setIsProgressModalOpen(true);
                  }}
                >
                  <Image 
                    source={{ uri: book.coverUrl }} 
                    style={[styles.bookCover, isRtl ? { marginLeft: 16, marginRight: 0 } : { marginRight: 16, marginLeft: 0 }]} 
                  />
                  <View style={[styles.bookInfo, isRtl && { alignItems: 'flex-end' }]}>
                    <View style={[styles.bookHeader, isRtl && { flexDirection: 'row-reverse' }]}>
                      <Text style={[styles.bookTitle, isRtl && { textAlign: 'right' }]} numberOfLines={2}>
                        {book.title}
                      </Text>
                      <View style={badgeStyle}>
                        <Text style={badgeTextStyle}>{langCode}</Text>
                      </View>
                    </View>
                    <Text style={styles.bookAuthor}>{book.author}</Text>
                    
                    {book.status === 'termine' ? (
                      <View style={[styles.progressTextRow, { marginTop: 8, width: '100%', justifyContent: isRtl ? 'flex-start' : 'flex-end' }]}>
                        <Text style={styles.progressText}>
                          <MaterialIcons name="check-circle" size={14} color={theme.colors.tertiary} /> Terminé
                        </Text>
                      </View>
                    ) : (
                      <View style={styles.bookProgressWrap}>
                        <View style={styles.progressBarBg}>
                          <View style={[styles.progressBarFill, { width: `${progress}%` }]} />
                        </View>
                        <View style={styles.progressTextRow}>
                          <Text style={styles.progressText}>
                            {book.status === 'pas-commence' ? 'Pas commencé' : 'Lecture en cours'}
                          </Text>
                          <Text style={styles.progressText}>{Math.round(progress)}%</Text>
                        </View>
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}
            {filteredBooks.length === 0 && (
              <View style={styles.emptyContainer}>
                <MaterialIcons name="menu-book" size={48} color={theme.colors.onSurfaceVariant} style={{ opacity: 0.5 }} />
                <Text style={styles.emptyText}>Aucun livre trouvé</Text>
              </View>
            )}
          </View>
        </ScrollView>

        {/* FLOATING ACTION BUTTON */}
        <TouchableOpacity style={styles.fab} onPress={() => setIsAddModalOpen(true)}>
          <MaterialIcons name="add" size={32} color={theme.colors.onSecondary} />
        </TouchableOpacity>

        {/* BOTTOM NAV */}
        <View style={styles.bottomNav}>
          <TouchableOpacity style={styles.navItemActive}>
            <MaterialIcons name="local-library" size={24} color={theme.colors.onPrimaryContainer} />
            <Text style={styles.navTextActive}>Bibliothèque</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem}>
            <MaterialIcons name="timer" size={24} color={theme.colors.onSurfaceVariant} />
            <Text style={styles.navText}>Sessions</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem}>
            <MaterialIcons name="person" size={24} color={theme.colors.onSurfaceVariant} />
            <Text style={styles.navText}>Profil</Text>
          </TouchableOpacity>
        </View>

        {/* MODAL: AJOUTER UN LIVRE */}
        <Modal
          visible={isAddModalOpen}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setIsAddModalOpen(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Ajouter un nouveau livre</Text>
              
              <ScrollView showsVerticalScrollIndicator={false} style={styles.modalForm}>
                <Text style={styles.inputLabel}>Titre *</Text>
                <TextInput
                  style={styles.textInput}
                  value={newTitle}
                  onChangeText={setNewTitle}
                  placeholder="Ex: Le Petit Prince"
                  placeholderTextColor={theme.colors.onSurfaceVariant + '80'}
                />

                <Text style={styles.inputLabel}>Auteur *</Text>
                <TextInput
                  style={styles.textInput}
                  value={newAuthor}
                  onChangeText={setNewAuthor}
                  placeholder="Ex: Antoine de Saint-Exupéry"
                  placeholderTextColor={theme.colors.onSurfaceVariant + '80'}
                />

                <Text style={styles.inputLabel}>Total de pages *</Text>
                <TextInput
                  style={styles.textInput}
                  value={newTotalPages}
                  onChangeText={setNewTotalPages}
                  placeholder="Ex: 96"
                  keyboardType="number-pad"
                  placeholderTextColor={theme.colors.onSurfaceVariant + '80'}
                />

                <Text style={styles.inputLabel}>URL de couverture (optionnelle)</Text>
                <TextInput
                  style={styles.textInput}
                  value={newCoverUrl}
                  onChangeText={setNewCoverUrl}
                  placeholder="Ex: https://image-url.com/cover.jpg"
                  placeholderTextColor={theme.colors.onSurfaceVariant + '80'}
                />

                <Text style={styles.inputLabel}>Langue</Text>
                <View style={styles.langButtonsRow}>
                  {['Français', 'Anglais', 'Arabe'].map((lang) => (
                    <TouchableOpacity
                      key={lang}
                      style={[
                        styles.langSelectBtn,
                        newLanguage === lang && styles.langSelectBtnActive
                      ]}
                      onPress={() => setNewLanguage(lang)}
                    >
                      <Text
                        style={[
                          styles.langSelectBtnText,
                          newLanguage === lang && styles.langSelectBtnTextActive
                        ]}
                      >
                        {lang}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.inputLabel}>Description (optionnelle)</Text>
                <TextInput
                  style={[styles.textInput, styles.textArea]}
                  value={newDescription}
                  onChangeText={setNewDescription}
                  placeholder="Brève description..."
                  multiline={true}
                  numberOfLines={3}
                  placeholderTextColor={theme.colors.onSurfaceVariant + '80'}
                />
              </ScrollView>

              <View style={styles.modalButtons}>
                <TouchableOpacity 
                  style={[styles.modalBtn, styles.modalBtnCancel]} 
                  onPress={() => setIsAddModalOpen(false)}
                >
                  <Text style={styles.modalBtnTextCancel}>Annuler</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.modalBtn, styles.modalBtnSubmit]} 
                  onPress={handleAddBook}
                >
                  <Text style={styles.modalBtnTextSubmit}>Ajouter</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* MODAL: METTRE À JOUR LA PROGRESSION */}
        <Modal
          visible={isProgressModalOpen}
          animationType="fade"
          transparent={true}
          onRequestClose={() => {
            setIsProgressModalOpen(false);
            setSelectedBookId(null);
          }}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContentCompact}>
              <Text style={styles.modalTitleCompact}>Progression de lecture</Text>
              {selectedBook && (
                <>
                  <Text style={styles.modalBookTitle}>{selectedBook.title}</Text>
                  <Text style={styles.modalBookAuthor}>de {selectedBook.author}</Text>
                  
                  <View style={styles.progressEditContainer}>
                    <Text style={styles.progressDetailLabel}>
                      Page actuelle : {progressPage} / {selectedBook.totalPages}
                    </Text>
                    
                    <View style={styles.incrementRow}>
                      <TouchableOpacity 
                        style={styles.adjustBtn} 
                        onPress={() => {
                          const val = Math.max(0, parseInt(progressPage || '0', 10) - 5);
                          setProgressPage(val.toString());
                        }}
                      >
                        <Text style={styles.adjustBtnText}>-5</Text>
                      </TouchableOpacity>
                      
                      <TextInput
                        style={styles.progressInput}
                        value={progressPage}
                        onChangeText={setProgressPage}
                        keyboardType="number-pad"
                        textAlign="center"
                      />
                      
                      <TouchableOpacity 
                        style={styles.adjustBtn} 
                        onPress={() => {
                          const val = Math.min(selectedBook.totalPages, parseInt(progressPage || '0', 10) + 5);
                          setProgressPage(val.toString());
                        }}
                      >
                        <Text style={styles.adjustBtnText}>+5</Text>
                      </TouchableOpacity>
                    </View>
                    
                    <View style={styles.quickSelectRow}>
                      <TouchableOpacity 
                        style={styles.quickBtn}
                        onPress={() => setProgressPage('0')}
                      >
                        <Text style={styles.quickBtnText}>0%</Text>
                      </TouchableOpacity>
                      <TouchableOpacity 
                        style={styles.quickBtn}
                        onPress={() => setProgressPage(Math.round(selectedBook.totalPages * 0.5).toString())}
                      >
                        <Text style={styles.quickBtnText}>50%</Text>
                      </TouchableOpacity>
                      <TouchableOpacity 
                        style={styles.quickBtn}
                        onPress={() => setProgressPage(selectedBook.totalPages.toString())}
                      >
                        <Text style={styles.quickBtnText}>100%</Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View style={styles.modalButtons}>
                    <TouchableOpacity 
                      style={[styles.modalBtn, styles.modalBtnCancel]} 
                      onPress={() => {
                        setIsProgressModalOpen(false);
                        setSelectedBookId(null);
                      }}
                    >
                      <Text style={styles.modalBtnTextCancel}>Annuler</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={[styles.modalBtn, styles.modalBtnSubmit]} 
                      onPress={handleUpdateProgress}
                    >
                      <Text style={styles.modalBtnTextSubmit}>Enregistrer</Text>
                    </TouchableOpacity>
                  </View>
                </>
              )}
            </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  container: {
    flex: 1,
  },
  header: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    backgroundColor: 'rgba(251, 251, 226, 0.9)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(96, 80, 220, 0.08)',
    zIndex: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  searchButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: theme.colors.onSurface,
    marginBottom: 16,
  },
  goalCard: {
    backgroundColor: theme.colors.surfaceContainerLowest,
    borderRadius: 16,
    padding: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: theme.colors.primaryContainer,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
    borderColor: 'rgba(200, 196, 215, 0.2)',
    borderWidth: 1,
  },
  goalInfo: {
    flex: 1,
    paddingRight: 16,
  },
  goalLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.onSurfaceVariant,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  goalValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginBottom: 8,
  },
  goalValueSub: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.onSurfaceVariant,
  },
  goalQuote: {
    fontSize: 14,
    fontStyle: 'italic',
    color: theme.colors.onSurfaceVariant,
  },
  goalProgressContainer: {
    width: 100,
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 32,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: theme.colors.surfaceContainerLow,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  statIcon: {
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.onSurface,
  },
  statLabel: {
    fontSize: 12,
    color: theme.colors.onSurfaceVariant,
  },
  libraryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  libraryActions: {
    flexDirection: 'row',
  },
  filtersScroll: {
    marginBottom: 16,
  },
  filtersContainer: {
    gap: 8,
  },
  filterBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: theme.colors.surfaceContainerHigh,
    marginRight: 8,
  },
  filterBtnActive: {
    backgroundColor: theme.colors.primary,
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.onSurfaceVariant,
  },
  filterTextActive: {
    color: theme.colors.onPrimary,
  },
  bookList: {
    gap: 16,
  },
  bookCard: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surfaceContainerLowest,
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
    borderColor: 'rgba(200, 196, 215, 0.1)',
    borderWidth: 1,
  },
  bookCover: {
    width: 80,
    height: 120,
    borderRadius: 8,
    backgroundColor: theme.colors.surfaceContainerHigh,
  },
  bookInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  bookHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  bookTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.onSurface,
    flex: 1,
    marginRight: 8,
  },
  langBadgeEN: {
    backgroundColor: 'rgba(0, 117, 84, 0.2)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  langBadgeTextEN: {
    color: theme.colors.tertiaryContainer,
    fontSize: 10,
    fontWeight: 'bold',
  },
  langBadgeAR: {
    backgroundColor: 'rgba(253, 135, 111, 0.2)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  langBadgeTextAR: {
    color: theme.colors.secondary,
    fontSize: 10,
    fontWeight: 'bold',
  },
  bookAuthor: {
    fontSize: 14,
    color: theme.colors.onSurfaceVariant,
    marginTop: 4,
    marginBottom: 8,
  },
  bookProgressWrap: {
    marginTop: 'auto',
  },
  progressBarBg: {
    height: 6,
    backgroundColor: theme.colors.surfaceContainerHigh,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: theme.colors.primary,
    borderRadius: 3,
  },
  progressTextRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressText: {
    fontSize: 12,
    color: theme.colors.onSurfaceVariant,
  },
  fab: {
    position: 'absolute',
    bottom: 80,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: theme.colors.secondary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
    zIndex: 50,
  },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 64,
    backgroundColor: theme.colors.surfaceContainerLowest,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    shadowColor: theme.colors.primaryContainer,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 10,
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  navItemActive: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: theme.colors.primaryContainer,
    borderRadius: 12,
  },
  navText: {
    fontSize: 12,
    color: theme.colors.onSurfaceVariant,
    marginTop: 4,
  },
  navTextActive: {
    fontSize: 12,
    color: theme.colors.onPrimaryContainer,
    marginTop: 4,
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
  },
  emptyText: {
    fontSize: 16,
    color: theme.colors.onSurfaceVariant,
    opacity: 0.7,
    marginTop: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(27, 29, 14, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: theme.colors.surface,
    borderRadius: 24,
    padding: 24,
    width: '100%',
    maxHeight: '85%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
    borderWidth: 1,
    borderColor: 'rgba(200, 196, 215, 0.2)',
  },
  modalContentCompact: {
    backgroundColor: theme.colors.surface,
    borderRadius: 24,
    padding: 24,
    width: '100%',
    maxWidth: 340,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
    borderWidth: 1,
    borderColor: 'rgba(200, 196, 215, 0.2)',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginBottom: 16,
  },
  modalTitleCompact: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginBottom: 8,
  },
  modalBookTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.onSurface,
  },
  modalBookAuthor: {
    fontSize: 14,
    color: theme.colors.onSurfaceVariant,
    marginBottom: 20,
  },
  modalForm: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.onSurface,
    marginBottom: 6,
    marginTop: 12,
  },
  textInput: {
    backgroundColor: theme.colors.surfaceContainerLowest,
    borderColor: 'rgba(200, 196, 215, 0.5)',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    color: theme.colors.onSurface,
    fontSize: 16,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  langButtonsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  langSelectBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(200, 196, 215, 0.5)',
    backgroundColor: theme.colors.surfaceContainerLowest,
    alignItems: 'center',
  },
  langSelectBtnActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  langSelectBtnText: {
    fontSize: 14,
    color: theme.colors.onSurfaceVariant,
    fontWeight: '600',
  },
  langSelectBtnTextActive: {
    color: theme.colors.onPrimary,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  modalBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBtnCancel: {
    backgroundColor: theme.colors.surfaceContainerHigh,
  },
  modalBtnSubmit: {
    backgroundColor: theme.colors.primary,
  },
  modalBtnTextCancel: {
    color: theme.colors.onSurfaceVariant,
    fontWeight: '600',
    fontSize: 16,
  },
  modalBtnTextSubmit: {
    color: theme.colors.onPrimary,
    fontWeight: '600',
    fontSize: 16,
  },
  progressEditContainer: {
    backgroundColor: theme.colors.surfaceContainerLow,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  progressDetailLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.onSurface,
    textAlign: 'center',
    marginBottom: 12,
  },
  incrementRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 16,
  },
  adjustBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: theme.colors.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  adjustBtnText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  progressInput: {
    backgroundColor: theme.colors.surfaceContainerLowest,
    borderColor: 'rgba(200, 196, 215, 0.5)',
    borderWidth: 1,
    borderRadius: 12,
    width: 80,
    height: 44,
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.onSurface,
  },
  quickSelectRow: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
  },
  quickBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: theme.colors.surfaceContainerHigh,
  },
  quickBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.onSurfaceVariant,
  },
});

