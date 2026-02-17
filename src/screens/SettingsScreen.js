import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  StatusBar,
  Linking,
  Modal,
  Pressable,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useMusic } from '../context/MusicContext';
import { COLORS, SIZES } from '../utils/theme';

const TRANSLATIONS = {
  English: {
    settings: 'Settings',
    playback: 'Playback',
    app: 'App',
    storage: 'Storage',
    about: 'About',
    autoplay: 'Autoplay',
    autoplayDesc: 'Play similar songs when queue ends',
    crossfade: 'Crossfade',
    crossfadeDesc: 'Smooth transition between songs',
    audioQuality: 'Audio Quality',
    notifications: 'Notifications',
    notificationsDesc: 'New releases and recommendations',
    darkMode: 'Dark Mode',
    language: 'Language',
    clearCache: 'Clear Cache',
    clearCacheDesc: 'Free up space',
    clearHistory: 'Clear Listening History',
    clearHistoryDesc: 'Remove all history',
    version: 'Version',
    rateApp: 'Rate Lyume',
    rateAppDesc: 'Love the app? Rate us!',
    sendFeedback: 'Send Feedback',
    sendFeedbackDesc: 'Help us improve',
    musicLover: 'Music Lover',
    freePlan: 'Free Plan',
    madeWithLove: 'Made with love',
    chooseQuality: 'Choose quality',
    chooseLanguage: 'Choose language',
    clearCacheTitle: 'Clear Cache',
    clearCacheBody: 'Are you sure you want to clear the cache?',
    clearHistoryTitle: 'Clear History',
    clearHistoryBody: 'This will remove your listening history.',
    cancel: 'Cancel',
    clear: 'Clear',
    doneCache: 'Cache cleared',
    doneHistory: 'History cleared',
    unableOpen: 'Unable to open. Please try again later.',
    unableMail: 'Please configure an email app first.',
    on: 'On',
    off: 'Off',
    qualityDesc: 'quality',
  },
  Hindi: {
    settings: 'सेटिंग्स',
    playback: 'प्लेबैक',
    app: 'ऐप',
    storage: 'स्टोरेज',
    about: 'जानकारी',
    autoplay: 'ऑटोप्ले',
    autoplayDesc: 'क्यू खत्म होने पर मिलते-जुलते गाने चलाएं',
    crossfade: 'क्रॉसफेड',
    crossfadeDesc: 'गानों के बीच स्मूद ट्रांज़िशन',
    audioQuality: 'ऑडियो क्वालिटी',
    notifications: 'नोटिफिकेशन',
    notificationsDesc: 'नए रिलीज़ और सुझाव',
    darkMode: 'डार्क मोड',
    language: 'भाषा',
    clearCache: 'कैश साफ करें',
    clearCacheDesc: 'स्पेस खाली करें',
    clearHistory: 'सुनने का इतिहास साफ करें',
    clearHistoryDesc: 'पूरा इतिहास हटाएं',
    version: 'वर्ज़न',
    rateApp: 'Lyume को रेट करें',
    rateAppDesc: 'ऐप पसंद आया? रेट करें!',
    sendFeedback: 'फ़ीडबैक भेजें',
    sendFeedbackDesc: 'हमें बेहतर बनाने में मदद करें',
    musicLover: 'म्यूजिक लवर',
    freePlan: 'फ्री प्लान',
    madeWithLove: 'प्यार से बनाया गया',
    chooseQuality: 'क्वालिटी चुनें',
    chooseLanguage: 'भाषा चुनें',
    clearCacheTitle: 'कैश साफ करें',
    clearCacheBody: 'क्या आप कैश साफ करना चाहते हैं?',
    clearHistoryTitle: 'इतिहास साफ करें',
    clearHistoryBody: 'यह आपका सुनने का इतिहास हटा देगा।',
    cancel: 'रद्द करें',
    clear: 'साफ करें',
    doneCache: 'कैश साफ हो गया',
    doneHistory: 'इतिहास साफ हो गया',
    unableOpen: 'खोलने में समस्या हुई। बाद में कोशिश करें।',
    unableMail: 'कृपया पहले ईमेल ऐप सेट करें।',
    on: 'चालू',
    off: 'बंद',
    qualityDesc: 'क्वालिटी',
  },
  Spanish: {
    settings: 'Configuración',
    playback: 'Reproducción',
    app: 'Aplicación',
    storage: 'Almacenamiento',
    about: 'Acerca de',
    autoplay: 'Reproducción automática',
    autoplayDesc: 'Reproducir canciones similares al terminar la cola',
    crossfade: 'Fundido',
    crossfadeDesc: 'Transición suave entre canciones',
    audioQuality: 'Calidad de audio',
    notifications: 'Notificaciones',
    notificationsDesc: 'Nuevos lanzamientos y recomendaciones',
    darkMode: 'Modo oscuro',
    language: 'Idioma',
    clearCache: 'Borrar caché',
    clearCacheDesc: 'Libera espacio',
    clearHistory: 'Borrar historial',
    clearHistoryDesc: 'Eliminar todo el historial',
    version: 'Versión',
    rateApp: 'Calificar Lyume',
    rateAppDesc: '¿Te gusta la app? ¡Califícanos!',
    sendFeedback: 'Enviar comentarios',
    sendFeedbackDesc: 'Ayúdanos a mejorar',
    musicLover: 'Amante de la música',
    freePlan: 'Plan gratis',
    madeWithLove: 'Hecho con amor',
    chooseQuality: 'Elegir calidad',
    chooseLanguage: 'Elegir idioma',
    clearCacheTitle: 'Borrar caché',
    clearCacheBody: '¿Seguro que quieres borrar la caché?',
    clearHistoryTitle: 'Borrar historial',
    clearHistoryBody: 'Esto eliminará tu historial de reproducción.',
    cancel: 'Cancelar',
    clear: 'Borrar',
    doneCache: 'Caché borrada',
    doneHistory: 'Historial borrado',
    unableOpen: 'No se pudo abrir. Inténtalo más tarde.',
    unableMail: 'Configura una app de correo primero.',
    on: 'Activado',
    off: 'Desactivado',
    qualityDesc: 'calidad',
  },
};

const AUDIO_QUALITIES = [
  { label: 'High (320kbps)', value: 'High' },
  { label: 'Medium (160kbps)', value: 'Medium' },
  { label: 'Low (96kbps)', value: 'Low' },
  { label: 'Lossless', value: 'Lossless' },
];

const APP_LANGUAGES = ['English', 'Hindi', 'Spanish'];

export default function SettingsScreen({ navigation }) {
  const { settings, updateSetting, clearHistory, clearCache } = useMusic();
  const [toast, setToast] = useState('');
  const [sheet, setSheet] = useState({ visible: false, title: '', subtitle: '', options: [] });

  const currentLanguage = TRANSLATIONS[settings.language] ? settings.language : 'English';
  const t = TRANSLATIONS[currentLanguage];
  const isDarkMode = settings.darkMode !== false;

  const palette = useMemo(
    () =>
      isDarkMode
        ? {
            background: COLORS.backgroundDark,
            gradient: COLORS.gradientBackground,
            card: COLORS.surface,
            cardBorder: COLORS.surfaceLight,
            primaryText: COLORS.textPrimary,
            secondaryText: COLORS.textSecondary,
            muted: COLORS.textMuted,
            iconBg: COLORS.primary + '15',
            divider: COLORS.surfaceLight,
            sheetBg: '#151724',
            sheetOption: '#1D2030',
          }
        : {
            background: '#F4F6FC',
            gradient: ['#F7F9FF', '#EEF2FF', '#E7ECFF'],
            card: '#FFFFFF',
            cardBorder: '#E7EAF6',
            primaryText: '#111827',
            secondaryText: '#4B5563',
            muted: '#6B7280',
            iconBg: '#FFE7F1',
            divider: '#EDF0F7',
            sheetBg: '#FFFFFF',
            sheetOption: '#F4F6FC',
          },
    [isDarkMode]
  );

  const styles = useMemo(() => createStyles(palette), [palette]);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(''), 1800);
  };

  const openSheet = (title, subtitle, options) => {
    setSheet({ visible: true, title, subtitle, options });
  };

  const closeSheet = () => {
    setSheet((prev) => ({ ...prev, visible: false }));
  };

  const openAudioQualityPicker = () => {
    openSheet(
      t.audioQuality,
      t.chooseQuality,
      AUDIO_QUALITIES.map((item) => ({
        label: item.label,
        selected: settings.audioQuality === item.value,
        onPress: () => {
          updateSetting('audioQuality', item.value);
          closeSheet();
        },
      }))
    );
  };

  const openLanguagePicker = () => {
    openSheet(
      t.language,
      t.chooseLanguage,
      APP_LANGUAGES.map((language) => ({
        label: language,
        selected: settings.language === language,
        onPress: () => {
          updateSetting('language', language);
          closeSheet();
          showToast(`${t.language}: ${language}`);
        },
      }))
    );
  };

  const openConfirm = (title, subtitle, confirmLabel, onConfirm) => {
    openSheet(title, subtitle, [
      { label: t.cancel, onPress: closeSheet },
      {
        label: confirmLabel,
        destructive: true,
        onPress: () => {
          onConfirm();
          closeSheet();
        },
      },
    ]);
  };

  const settingsSections = useMemo(
    () => [
      {
        title: t.playback,
        items: [
          { id: 'autoPlay', icon: 'play-circle', label: t.autoplay, desc: t.autoplayDesc, type: 'switch' },
          { id: 'crossfade', icon: 'swap-horizontal', label: t.crossfade, desc: t.crossfadeDesc, type: 'switch' },
          { id: 'audioQuality', icon: 'musical-notes', label: t.audioQuality, desc: `${settings.audioQuality || 'High'} ${t.qualityDesc}`, type: 'nav' },
        ],
      },
      {
        title: t.app,
        items: [
          { id: 'notifications', icon: 'notifications', label: t.notifications, desc: t.notificationsDesc, type: 'switch' },
          { id: 'darkMode', icon: 'moon', label: t.darkMode, desc: settings.darkMode ? t.on : t.off, type: 'switch' },
          { id: 'language', icon: 'language', label: t.language, desc: settings.language || 'English', type: 'nav' },
        ],
      },
      {
        title: t.storage,
        items: [
          { id: 'clearCache', icon: 'trash', label: t.clearCache, desc: t.clearCacheDesc, type: 'action' },
          { id: 'clearHistory', icon: 'time', label: t.clearHistory, desc: t.clearHistoryDesc, type: 'action' },
        ],
      },
      {
        title: t.about,
        items: [
          { id: 'version', icon: 'information-circle', label: t.version, desc: '1.0.0', type: 'info' },
          { id: 'rate', icon: 'star', label: t.rateApp, desc: t.rateAppDesc, type: 'action' },
          { id: 'feedback', icon: 'chatbubble', label: t.sendFeedback, desc: t.sendFeedbackDesc, type: 'action' },
        ],
      },
    ],
    [t, settings.audioQuality, settings.darkMode, settings.language]
  );

  const handleAction = (id) => {
    switch (id) {
      case 'clearCache':
        openConfirm(t.clearCacheTitle, t.clearCacheBody, t.clear, () => {
          clearCache();
          showToast(t.doneCache);
        });
        break;
      case 'clearHistory':
        openConfirm(t.clearHistoryTitle, t.clearHistoryBody, t.clear, () => {
          clearHistory();
          showToast(t.doneHistory);
        });
        break;
      case 'rate':
        Linking.openURL('https://expo.dev').catch(() => showToast(t.unableOpen));
        break;
      case 'feedback':
        Linking.openURL('mailto:hello@lyume.app?subject=Lyume%20Feedback').catch(() => showToast(t.unableMail));
        break;
      case 'audioQuality':
        openAudioQualityPicker();
        break;
      case 'language':
        openLanguagePicker();
        break;
      default:
        break;
    }
  };

  const renderItem = (item) => (
    <TouchableOpacity
      key={item.id}
      style={styles.settingItem}
      activeOpacity={item.type === 'switch' || item.type === 'info' ? 1 : 0.7}
      onPress={() => {
        if (item.type === 'action' || item.type === 'nav') handleAction(item.id);
      }}
    >
      <View style={styles.settingIconWrap}>
        <Ionicons name={item.icon} size={20} color={COLORS.primary} />
      </View>

      <View style={styles.settingContent}>
        <Text style={styles.settingLabel}>{item.label}</Text>
        <Text style={styles.settingDesc}>{item.desc}</Text>
      </View>

      {item.type === 'switch' && (
        <Switch
          value={settings[item.id] || false}
          onValueChange={(nextValue) => updateSetting(item.id, nextValue)}
          trackColor={{ false: '#A4ACB955', true: COLORS.primary + '66' }}
          thumbColor={settings[item.id] ? COLORS.primary : '#C4C9D4'}
        />
      )}

      {item.type === 'nav' && <Ionicons name="chevron-forward" size={18} color={palette.muted} />}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} backgroundColor={palette.background} />

      <LinearGradient colors={palette.gradient} style={styles.gradient}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
          <View style={styles.header}>
            <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
              <Ionicons name="arrow-back" size={24} color={palette.primaryText} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>{t.settings}</Text>
            <View style={{ width: 44 }} />
          </View>

          <TouchableOpacity style={styles.profileCard} activeOpacity={0.85}>
            <LinearGradient colors={COLORS.gradientPrimary} style={styles.profileAvatar}>
              <Ionicons name="person" size={28} color={COLORS.white} />
            </LinearGradient>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{t.musicLover}</Text>
              <Text style={styles.profileSub}>{t.freePlan}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={palette.muted} />
          </TouchableOpacity>

          {settingsSections.map((section) => (
            <View key={section.title} style={styles.section}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <View style={styles.sectionCard}>
                {section.items.map((item, idx) => (
                  <React.Fragment key={item.id}>
                    {renderItem(item)}
                    {idx < section.items.length - 1 && <View style={styles.divider} />}
                  </React.Fragment>
                ))}
              </View>
            </View>
          ))}

          <Text style={styles.footer}>Lyume v1.0.0{'\n'}{t.madeWithLove}</Text>
        </ScrollView>
      </LinearGradient>

      <Modal visible={sheet.visible} transparent animationType="fade" onRequestClose={closeSheet}>
        <Pressable style={styles.modalBackdrop} onPress={closeSheet}>
          <Pressable style={styles.sheetCard} onPress={() => {}}>
            <Text style={styles.sheetTitle}>{sheet.title}</Text>
            {!!sheet.subtitle && <Text style={styles.sheetSubtitle}>{sheet.subtitle}</Text>}

            <View style={styles.sheetList}>
              {sheet.options.map((option, index) => (
                <TouchableOpacity
                  key={`${option.label}-${index}`}
                  style={styles.sheetOption}
                  activeOpacity={0.75}
                  onPress={option.onPress}
                >
                  <Text
                    style={[
                      styles.sheetOptionText,
                      option.destructive && styles.sheetOptionDanger,
                      option.selected && styles.sheetOptionSelected,
                    ]}
                  >
                    {option.label}
                  </Text>
                  {option.selected && <Ionicons name="checkmark-circle" size={20} color={COLORS.primary} />}
                </TouchableOpacity>
              ))}
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {!!toast && (
        <View style={styles.toast}>
          <Text style={styles.toastText}>{toast}</Text>
        </View>
      )}
    </View>
  );
}

const createStyles = (palette) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: palette.background,
    },
    gradient: {
      flex: 1,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: SIZES.lg,
      paddingTop: (StatusBar.currentHeight || 44) + SIZES.md,
      paddingBottom: SIZES.md,
    },
    backBtn: {
      width: 44,
      height: 44,
      justifyContent: 'center',
      alignItems: 'center',
    },
    headerTitle: {
      fontSize: 20,
      color: palette.primaryText,
      fontWeight: '800',
      letterSpacing: -0.3,
    },
    profileCard: {
      flexDirection: 'row',
      alignItems: 'center',
      marginHorizontal: SIZES.lg,
      marginBottom: SIZES.lg,
      backgroundColor: palette.card,
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: palette.cardBorder,
    },
    profileAvatar: {
      width: 50,
      height: 50,
      borderRadius: 25,
      justifyContent: 'center',
      alignItems: 'center',
    },
    profileInfo: {
      flex: 1,
      marginLeft: 14,
    },
    profileName: {
      fontSize: 17,
      color: palette.primaryText,
      fontWeight: '700',
    },
    profileSub: {
      fontSize: 13,
      color: palette.secondaryText,
      marginTop: 2,
    },
    section: {
      marginBottom: SIZES.md,
    },
    sectionTitle: {
      fontSize: 13,
      color: palette.muted,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 1,
      paddingHorizontal: SIZES.lg,
      marginBottom: 8,
    },
    sectionCard: {
      marginHorizontal: SIZES.lg,
      backgroundColor: palette.card,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: palette.cardBorder,
      overflow: 'hidden',
    },
    settingItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 14,
      paddingVertical: 14,
    },
    settingIconWrap: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: palette.iconBg,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12,
    },
    settingContent: {
      flex: 1,
    },
    settingLabel: {
      fontSize: 15,
      color: palette.primaryText,
      fontWeight: '600',
    },
    settingDesc: {
      fontSize: 12,
      color: palette.secondaryText,
      marginTop: 2,
    },
    divider: {
      height: 1,
      backgroundColor: palette.divider,
      marginLeft: 62,
    },
    footer: {
      textAlign: 'center',
      color: palette.muted,
      fontSize: 12,
      marginTop: 20,
      lineHeight: 18,
    },
    modalBackdrop: {
      flex: 1,
      backgroundColor: '#00000088',
      justifyContent: 'flex-end',
      padding: SIZES.lg,
    },
    sheetCard: {
      backgroundColor: palette.sheetBg,
      borderRadius: 18,
      padding: 16,
      borderWidth: 1,
      borderColor: palette.cardBorder,
    },
    sheetTitle: {
      color: palette.primaryText,
      fontSize: 24,
      fontWeight: '800',
      marginBottom: 4,
    },
    sheetSubtitle: {
      color: palette.secondaryText,
      fontSize: 14,
      marginBottom: 14,
    },
    sheetList: {
      gap: 8,
    },
    sheetOption: {
      minHeight: 46,
      borderRadius: 12,
      backgroundColor: palette.sheetOption,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 14,
    },
    sheetOptionText: {
      color: palette.primaryText,
      fontSize: 16,
      fontWeight: '600',
    },
    sheetOptionDanger: {
      color: '#FF5A67',
    },
    sheetOptionSelected: {
      color: COLORS.primary,
    },
    toast: {
      position: 'absolute',
      top: (StatusBar.currentHeight || 32) + 8,
      alignSelf: 'center',
      backgroundColor: '#151724EE',
      borderRadius: 999,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderWidth: 1,
      borderColor: '#FFFFFF22',
    },
    toastText: {
      color: '#FFFFFF',
      fontSize: 13,
      fontWeight: '600',
    },
  });
