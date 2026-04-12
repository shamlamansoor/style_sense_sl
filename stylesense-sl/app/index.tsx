import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  SafeAreaView,
  ImageBackground,
  useWindowDimensions,
} from 'react-native';

/* ══════════════════════════════════════════════
   BREAKPOINTS
══════════════════════════════════════════════ */
const BP = { tablet: 768, desktop: 1024 } as const;

/* ══════════════════════════════════════════════
   RESPONSIVE HELPERS
══════════════════════════════════════════════ */
function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** Scale font size between mobile and desktop limits */
function fontSize(
  mobile: number,
  desktop: number,
  width: number
): number {
  if (width <= BP.tablet) return mobile;
  if (width >= BP.desktop) return desktop;
  const t = (width - BP.tablet) / (BP.desktop - BP.tablet);
  return Math.round(mobile + t * (desktop - mobile));
}

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1600&q=90';

/* ══════════════════════════════════════════════
   COMPONENT
══════════════════════════════════════════════ */
export default function LandingScreen() {
  const { width, height } = useWindowDimensions();

  const isMobile  = width < BP.tablet;
  const isTablet  = width >= BP.tablet && width < BP.desktop;
  const isDesktop = width >= BP.desktop;

  /* ── Dynamic sizes ── */
  const contentMaxW  = isMobile ? width          : isTablet ? 560   : 640;
  const appNameFS    = fontSize(30, 42, width);
  const taglineFS    = fontSize(16, 22, width);
  const descFS       = fontSize(13, 15, width);
  const btnFS        = fontSize(14, 16, width);
  const btnPadV      = isMobile ? 14              : 16;
  const btnW         = clamp(contentMaxW * 0.82, 200, 480);
  const btnRadius    = 50;
  const logoSize     = fontSize(64, 80, width);
  const logoRadius   = fontSize(18, 24, width);
  const logoFS       = fontSize(28, 36, width);
  const hPad         = isMobile ? 20              : isTablet ? 40 : 60;
  const iconFS       = isMobile ? 11              : 13;
  const iconPadH     = isMobile ? 10              : 14;
  const iconPadV     = isMobile ? 6               : 8;
  const footerFS     = isMobile ? 10              : 12;
  const topOffset    = isMobile ? 12              : 20;
  const rightOffset  = isMobile ? 12              : 24;

  const handleLogin    = () => console.log('Login / Sign Up pressed');
  const handleGuest    = () => console.log('Continue as Guest pressed');
  const handleChatbot  = () => console.log('Chatbot pressed');
  const handleQuiz     = () => console.log('Quiz pressed');
  const handleLanguage = () => console.log('Language switch pressed');

  return (
    <ImageBackground
      source={{ uri: HERO_IMAGE }}
      style={styles.background}
      resizeMode="cover"
    >
      {/* Dark overlay */}
      <View style={styles.overlay} />

      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <SafeAreaView style={styles.safeArea}>

        {/* ════════════════════════════════════════
            TOP-RIGHT: Vertical icon buttons
        ════════════════════════════════════════ */}
        <View style={[styles.topRight, { top: topOffset, right: rightOffset }]}>
          {[
            { label: '💬  Chat',  onPress: handleChatbot  },
            { label: '📋  Quiz',  onPress: handleQuiz     },
            { label: '🌐  Lang',  onPress: handleLanguage },
          ].map(({ label, onPress }) => (
            <TouchableOpacity
              key={label}
              onPress={onPress}
              activeOpacity={0.75}
              style={[
                styles.iconBtn,
                {
                  paddingHorizontal: iconPadH,
                  paddingVertical: iconPadV,
                },
              ]}
            >
              <Text style={[styles.iconBtnText, { fontSize: iconFS }]}>
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ════════════════════════════════════════
            CENTER CONTENT
        ════════════════════════════════════════ */}
        <View style={styles.centerOuter}>
          <View
            style={[
              styles.centerInner,
              {
                maxWidth: contentMaxW,
                paddingHorizontal: hPad,
              },
            ]}
          >

            {/* Logo */}
            <View
              style={[
                styles.logoBox,
                {
                  width: logoSize,
                  height: logoSize,
                  borderRadius: logoRadius,
                },
              ]}
            >
              <Text style={[styles.logoLetter, { fontSize: logoFS }]}>S</Text>
            </View>

            {/* App name */}
            <Text style={[styles.appName, { fontSize: appNameFS, marginTop: 18 }]}>
              StyleSense SL
            </Text>

            {/* Tagline */}
            <Text style={[styles.tagline, { fontSize: taglineFS, marginTop: 8 }]}>
              Discover Your Perfect Style.
            </Text>

            {/* Description */}
            <Text
              style={[
                styles.description,
                {
                  fontSize: descFS,
                  lineHeight: descFS * 1.7,
                  marginTop: 10,
                  maxWidth: clamp(contentMaxW - hPad * 2, 260, 520),
                },
              ]}
            >
              Personalized recommendations from Sri Lanka's finest local designers
              — matched to your style, taste, and location.
            </Text>

            {/* Divider */}
            <View style={styles.divider} />

            {/* Buttons */}
            <View style={styles.buttonGroup}>
              {[
                { label: 'Login / Sign Up',   onPress: handleLogin },
                { label: 'Continue as Guest', onPress: handleGuest },
              ].map(({ label, onPress }) => (
                <TouchableOpacity
                  key={label}
                  onPress={onPress}
                  activeOpacity={0.88}
                  style={[
                    styles.button,
                    {
                      width: btnW,
                      paddingVertical: btnPadV,
                      borderRadius: btnRadius,
                    },
                  ]}
                >
                  <Text style={[styles.buttonText, { fontSize: btnFS }]}>
                    {label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

          </View>
        </View>

        {/* ════════════════════════════════════════
            FOOTER
        ════════════════════════════════════════ */}
        <Text
          style={[styles.footer, { fontSize: footerFS }]}
          numberOfLines={1}
        >
          © 2026 StyleSense SL. All rights reserved.
        </Text>

      </SafeAreaView>
    </ImageBackground>
  );
}

/* ══════════════════════════════════════════════
   STYLES (only static, non-responsive values)
══════════════════════════════════════════════ */
const styles = StyleSheet.create({

  background: {
    flex: 1,
  },

  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },

  safeArea: {
    flex: 1,
  },

  /* ── Top-right vertical stack ── */
  topRight: {
    position: 'absolute',
    alignItems: 'flex-end',
    gap: 6,
    zIndex: 20,
  },

  iconBtn: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },

  iconBtnText: {
    color: '#ffffff',
    fontWeight: '600',
    letterSpacing: 0.3,
  },

  /* ── Center layout ── */
  centerOuter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* maxWidth container — keeps content narrow on large screens */
  centerInner: {
    width: '100%',
    alignItems: 'center',
  },

  logoBox: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  logoLetter: {
    color: '#ffffff',
    fontWeight: '900',
  },

  appName: {
    color: '#ffffff',
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 0.5,
  },

  tagline: {
    color: '#eeeeee',
    fontWeight: '500',
    textAlign: 'center',
    letterSpacing: 0.3,
  },

  description: {
    color: '#cccccc',
    textAlign: 'center',
    fontWeight: '300',
  },

  divider: {
    width: 40,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.35)',
    borderRadius: 2,
    marginVertical: 26,
  },

  buttonGroup: {
    alignItems: 'center',
    gap: 14,
  },

  /* Both buttons — same style */
  button: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.65)',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },

  buttonText: {
    color: '#ffffff',
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  footer: {
    color: 'rgba(255,255,255,0.4)',
    textAlign: 'center',
    paddingBottom: 16,
    letterSpacing: 0.2,
  },
});
