import React, { useEffect, useRef } from 'react'
import { Animated, StyleSheet, Text, View } from 'react-native'
import Svg, { Circle, Ellipse, G, Line, Polygon, Path } from 'react-native-svg'

const BG = '#1C0F0A'
const GOLD = '#D4851A'
const RED = '#C2410C'
const YELLOW = '#F59E0B'

function RoosterLogo({ size = 120 }: { size?: number }) {
  const s = size / 120
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120">
      {/* Background circle */}
      <Circle cx="60" cy="60" r="59" fill={BG} />
      {/* Outer gold ring */}
      <Circle cx="60" cy="60" r="59" fill="none" stroke={GOLD} strokeWidth="2.5" />
      <Circle cx="60" cy="60" r="54" fill="none" stroke={GOLD} strokeWidth="0.8" opacity="0.5" />

      {/* Comb — 3 peaks */}
      <Polygon points="36,52 40,28 44,52" fill={RED} />
      <Polygon points="43,50 48,22 53,50" fill={RED} />
      <Polygon points="52,51 56,27 60,51" fill={RED} />

      {/* Head */}
      <Circle cx="50" cy="63" r="18" fill={GOLD} />

      {/* Neck + body */}
      <Ellipse cx="55" cy="83" rx="16" ry="11" fill={GOLD} />

      {/* Tail feathers */}
      <Path d="M38,76 Q18,42 14,28" stroke={GOLD} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <Path d="M38,76 Q16,48 20,32" stroke={GOLD} strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <Path d="M38,76 Q18,56 24,40" stroke={GOLD} strokeWidth="2" fill="none" strokeLinecap="round" />
      <Path d="M38,76 Q22,62 28,50" stroke={GOLD} strokeWidth="1.8" fill="none" strokeLinecap="round" />

      {/* Beak */}
      <Polygon points="66,60 76,63 66,67" fill={YELLOW} />

      {/* Wattle */}
      <Ellipse cx="70" cy="72" rx="4" ry="6" fill={RED} />

      {/* Eye */}
      <Circle cx="60" cy="60" r="3.5" fill="#1A0A05" />
      <Circle cx="61" cy="59" r="1.5" fill="white" />

      {/* Wing detail */}
      <Path d="M40,72 Q52,68 62,72" stroke="#B45309" strokeWidth="1.2" fill="none" />

      {/* Legs */}
      <Line x1="50" y1="93" x2="46" y2="108" stroke={GOLD} strokeWidth="2" strokeLinecap="round" />
      <Line x1="58" y1="93" x2="62" y2="108" stroke={GOLD} strokeWidth="2" strokeLinecap="round" />

      {/* Feet */}
      <Line x1="46" y1="108" x2="40" y2="112" stroke={GOLD} strokeWidth="1.5" strokeLinecap="round" />
      <Line x1="46" y1="108" x2="48" y2="114" stroke={GOLD} strokeWidth="1.5" strokeLinecap="round" />
      <Line x1="62" y1="108" x2="56" y2="112" stroke={GOLD} strokeWidth="1.5" strokeLinecap="round" />
      <Line x1="62" y1="108" x2="64" y2="114" stroke={GOLD} strokeWidth="1.5" strokeLinecap="round" />

      {/* Spur */}
      <Line x1="46" y1="104" x2="41" y2="100" stroke={GOLD} strokeWidth="1.5" strokeLinecap="round" />
    </Svg>
  )
}

export default function AppSplashScreen() {
  const scale = useRef(new Animated.Value(0.75)).current
  const opacity = useRef(new Animated.Value(0)).current
  const taglineOpacity = useRef(new Animated.Value(0)).current
  const dotScale1 = useRef(new Animated.Value(0.3)).current
  const dotScale2 = useRef(new Animated.Value(0.3)).current
  const dotScale3 = useRef(new Animated.Value(0.3)).current

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 1,
        tension: 45,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start(() => {
      Animated.timing(taglineOpacity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }).start()
    })

    // Loading dots pulse animation
    const pulseDot = (dot: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.spring(dot, { toValue: 1, tension: 80, friction: 5, useNativeDriver: true }),
          Animated.spring(dot, { toValue: 0.3, tension: 80, friction: 5, useNativeDriver: true }),
        ])
      )
    pulseDot(dotScale1, 0).start()
    pulseDot(dotScale2, 180).start()
    pulseDot(dotScale3, 360).start()
  }, [])

  return (
    <View style={styles.container}>
      {/* Decorative bg circle */}
      <View style={styles.bgCircle} />

      <Animated.View style={[styles.logoWrap, { opacity, transform: [{ scale }] }]}>
        <RoosterLogo size={160} />
      </Animated.View>

      <Animated.View style={[styles.textWrap, { opacity }]}>
        <Text style={styles.appName}>GAMEFOWL</Text>
        <Text style={styles.appNameSub}>FARM</Text>
        <Animated.Text style={[styles.tagline, { opacity: taglineOpacity }]}>
          Breed · Track · Win
        </Animated.Text>
      </Animated.View>

      <View style={styles.dotsRow}>
        {[dotScale1, dotScale2, dotScale3].map((dot, i) => (
          <Animated.View
            key={i}
            style={[styles.dot, { transform: [{ scale: dot }] }]}
          />
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
  },
  bgCircle: {
    position: 'absolute',
    width: 400,
    height: 400,
    borderRadius: 200,
    backgroundColor: '#2C1810',
    opacity: 0.6,
  },
  logoWrap: {
    shadowColor: GOLD,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 12,
  },
  textWrap: {
    alignItems: 'center',
    gap: 2,
  },
  appName: {
    fontSize: 32,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 6,
  },
  appNameSub: {
    fontSize: 20,
    fontWeight: '300',
    color: GOLD,
    letterSpacing: 10,
    marginTop: -4,
  },
  tagline: {
    fontSize: 13,
    color: '#A07040',
    letterSpacing: 3,
    marginTop: 8,
    fontWeight: '500',
  },
  dotsRow: {
    position: 'absolute',
    bottom: 60,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: GOLD,
  },
})
