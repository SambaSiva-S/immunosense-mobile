// app/(tabs)/index.tsx — ImmunoSense Home
import { Dragonfly } from '@/components/Dragonfly';
import { radius, lightTheme as t, type as ty } from '@/constants/immunoTheme';
import { firstName, useSession } from '@/lib/session';
import React, { useEffect, useState } from 'react';
import { AppState, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

/** The time now, brought up to date whenever the app is opened again. */
function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => { if (state === 'active') setNow(new Date()); });
    return () => sub.remove();
  }, []);
  return now;
}

export default function Home() {
  const { session } = useSession();
  const now = useNow();
  const hour = now.getHours();
  const hello = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={styles.scroll}>
      <View style={styles.greetRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.h1}>{hello}, {firstName(session)}</Text>
          <View style={styles.subRow}>
            <Text style={styles.sub}>{now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</Text>
          </View>
        </View>
        <Dragonfly size={34} color={t.ink} />
      </View>

      <Text style={styles.sample}>Example data. Your own check-ins will show here once they are connected.</Text>

      <View style={styles.hero}>
        <Text style={styles.eyebrow}>TODAY'S REFLECTION</Text>
        <Text style={styles.state}>Settled</Text>
        <Text style={styles.lead}>Things look steady today.</Text>
        <View style={styles.conf}>
          <View style={styles.cbars}>
            <View style={[styles.cbar, { height: 5 }]} />
            <View style={[styles.cbar, { height: 8 }]} />
            <View style={[styles.cbar, { height: 12 }]} />
            <View style={[styles.cbar, { height: 12, backgroundColor: t.line }]} />
          </View>
          <Text style={styles.confText}>Moderate confidence — keep logging</Text>
        </View>
        <Text style={styles.disc}>ⓘ  Wellness insight, not medical advice</Text>
      </View>

      <TouchableOpacity style={styles.flarebar} activeOpacity={0.85}>
        <View style={styles.fic}><Text style={{ color: '#fff', fontSize: 15 }}>✦</Text></View>
        <Text style={styles.ft}>I'm feeling a flare</Text>
        <Text style={styles.fgo}>Log now ›</Text>
      </TouchableOpacity>

      <Text style={styles.seclabel}>YOUR SIGNALS</Text>
      <View style={styles.signalHero}>
        <View style={styles.rowBetween}>
          <View style={[styles.gdot, { backgroundColor: t.goldDot }]} />
          <Text style={styles.trendUp}>↑ elevated today ›</Text>
        </View>
        <Text style={styles.signalName}>Environment</Text>
        <Text style={styles.signalVal}>Air quality · AQI 62</Text>
        <Text style={styles.signalNote}>Slightly high — worth a note if you're sensitive</Text>
      </View>
      <View style={styles.grid}>
        <View style={styles.mcard}>
          <View style={styles.rowStart}><View style={[styles.gdot,{backgroundColor:t.sage}]} /><Text style={styles.trendDown}>↓12%</Text></View>
          <Text style={styles.mname}>Symptoms</Text><Text style={styles.mval}>Calmer</Text>
        </View>
        <View style={styles.mcard}>
          <View style={styles.rowStart}><View style={styles.gdot} /><Text style={styles.trendFlat}>steady</Text></View>
          <Text style={styles.mname}>Biomarkers</Text><Text style={styles.mval}>CRP 3.1</Text>
        </View>
        <View style={styles.mcard}>
          <View style={styles.rowStart}><View style={[styles.gdot,{backgroundColor:t.sage}]} /><Text style={styles.trendDown}>↓ better</Text></View>
          <Text style={styles.mname}>Diet</Text><Text style={styles.mval}>Anti-infl.</Text>
        </View>
        <View style={styles.mcard}>
          <View style={styles.rowStart}><View style={[styles.gdot,{backgroundColor:t.sage}]} /><Text style={styles.trendDown}>rested</Text></View>
          <Text style={styles.mname}>Wearable</Text><Text style={styles.mval}>HRV 58</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.primaryBtn} activeOpacity={0.9}>
        <Text style={styles.primaryText}>Log how I feel today</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 22, paddingTop: 60, paddingBottom: 60 },
  greetRow: { marginTop: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  h1: { fontSize: ty.h1, color: t.ink, fontFamily: 'Fraunces_500Medium', letterSpacing: -0.3 },
  subRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 8 },
  sub: { fontSize: 12.5, color: t.inkFaint, fontFamily: 'Inter_400Regular' },
  sample: { marginTop: 14, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 12, backgroundColor: t.goldWash, color: '#7a5510', fontSize: 12, lineHeight: 17, fontFamily: 'Inter_500Medium' },
  hero: {
    marginTop: 16, borderRadius: radius.cardLg, padding: 22, backgroundColor: t.card,
    borderWidth: 1, borderColor: t.line,
    shadowColor: '#3c321e', shadowOpacity: 0.12, shadowRadius: 24, shadowOffset: { width: 0, height: 12 }, elevation: 3,
  },
  eyebrow: { fontSize: 11, letterSpacing: 1.6, color: t.inkFaint, fontFamily: 'Inter_600SemiBold' },
  state: { fontSize: ty.heroState, color: t.teal, fontFamily: 'Fraunces_600SemiBold', letterSpacing: -0.8, marginTop: 8 },
  lead: { fontSize: 14.5, color: t.inkSoft, marginTop: 6, fontFamily: 'Inter_400Regular' },
  conf: {
    flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 15, alignSelf: 'flex-start',
    paddingVertical: 7, paddingHorizontal: 12, borderRadius: 999, backgroundColor: t.tealWash, borderWidth: 1, borderColor: t.tealLine,
  },
  cbars: { flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: 12 },
  cbar: { width: 3, borderRadius: 2, backgroundColor: t.teal },
  confText: { fontSize: 11.5, color: t.teal, fontFamily: 'Inter_600SemiBold' },
  disc: { marginTop: 13, fontSize: 10.5, color: t.inkFaint, fontFamily: 'Inter_400Regular' },
  flarebar: {
    marginTop: 14, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 15,
    backgroundColor: t.terraWash, borderWidth: 1.5, borderColor: t.terraLine,
    flexDirection: 'row', alignItems: 'center', gap: 11,
  },
  fic: { width: 30, height: 30, borderRadius: 9, backgroundColor: t.terra, alignItems: 'center', justifyContent: 'center' },
  ft: { fontSize: 14, fontFamily: 'Inter_600SemiBold', color: t.terra, flex: 1 },
  fgo: { fontSize: 12, fontFamily: 'Inter_600SemiBold', color: t.terra, opacity: 0.7 },
  seclabel: { marginTop: 24, marginBottom: 12, fontSize: 11, letterSpacing: 1.4, color: t.inkFaint, fontFamily: 'Inter_600SemiBold' },
  signalHero: { borderRadius: 20, padding: 16, backgroundColor: t.goldWash, borderWidth: 1, borderColor: t.goldLine, marginBottom: 10 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowStart: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  signalName: { marginTop: 10, fontSize: 12, color: t.inkSoft, fontFamily: 'Inter_600SemiBold' },
  signalVal: { marginTop: 3, fontSize: 21, color: t.ink, fontFamily: 'Fraunces_600SemiBold', letterSpacing: -0.3 },
  signalNote: { marginTop: 4, fontSize: 11.5, color: t.gold, fontFamily: 'Inter_500Medium' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  mcard: { width: '47.6%', borderRadius: 18, padding: 14, backgroundColor: t.card, borderWidth: 1, borderColor: t.line },
  mname: { marginTop: 12, fontSize: 11.5, color: t.inkSoft, fontFamily: 'Inter_500Medium' },
  mval: { marginTop: 2, fontSize: 16, color: t.ink, fontFamily: 'Fraunces_600SemiBold' },
  gdot: { width: 8, height: 8, borderRadius: 4, backgroundColor: t.teal },
  trendUp: { fontSize: 11, color: t.gold, fontFamily: 'Inter_600SemiBold' },
  trendDown: { fontSize: 11, color: t.sage, fontFamily: 'Inter_600SemiBold' },
  trendFlat: { fontSize: 11, color: t.inkFaint, fontFamily: 'Inter_600SemiBold' },
  primaryBtn: {
    marginTop: 22, borderRadius: 16, paddingVertical: 16, backgroundColor: t.teal, alignItems: 'center',
    shadowColor: t.tealBright, shadowOpacity: 0.4, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 4,
  },
  primaryText: { color: '#fff', fontSize: 14.5, fontFamily: 'Inter_600SemiBold' },
});

