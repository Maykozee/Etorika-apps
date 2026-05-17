import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import { Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useLanguage } from "@/context/LanguageContext";
import { TRENDING_HASHTAGS } from "@/data/taskData";
import { useColors } from "@/hooks/useColors";

const CATEGORIES = ["all", "music", "fashion", "comedy", "fitness", "gaming"] as const;
const COUNTRIES = ["all", "ethiopia", "usa", "uae", "uk", "global"] as const;

type Category = (typeof CATEGORIES)[number];
type Country = (typeof COUNTRIES)[number];

export default function TrendsScreen() {
  const colors = useColors();
  const { t } = useLanguage();
  const insets = useSafeAreaInsets();
  const [selectedCountry, setSelectedCountry] = useState<Country>("all");
  const [selectedCategory, setSelectedCategory] = useState<Category>("all");
  const [copiedTag, setCopiedTag] = useState<string | null>(null);
  const [generated, setGenerated] = useState<string[]>([]);

  const countryKey = selectedCountry === "all" ? "all" : selectedCountry;
  const categoryKey = selectedCategory;
  const hashtagsData = TRENDING_HASHTAGS[countryKey] ?? TRENDING_HASHTAGS.all;
  const hashtags = hashtagsData[categoryKey] ?? hashtagsData.all ?? [];

  const handleCopyTag = async (tag: string) => {
    await Clipboard.setStringAsync(tag);
    setCopiedTag(tag);
    if (Platform.OS !== "web") {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setTimeout(() => setCopiedTag(null), 1500);
  };

  const handleGenerate = async () => {
    if (Platform.OS !== "web") {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    const pool = [...hashtags];
    const shuffled = pool.sort(() => Math.random() - 0.5).slice(0, 5);
    const extras = [
      "#fyp",
      "#foryoupage",
      "#viral",
      "#explore",
      "#trending2025",
      "#content",
      "#growth",
    ];
    setGenerated([...shuffled, ...extras.slice(0, 3)]);
  };

  const categoryLabels: Record<Category, string> = {
    all: t("all"),
    music: t("music"),
    fashion: t("fashion"),
    comedy: t("comedy"),
    fitness: t("fitness"),
    gaming: t("gaming"),
  };

  const countryLabels: Record<Country, string> = {
    all: t("all"),
    ethiopia: t("ethiopia"),
    usa: t("usa"),
    uae: t("uae"),
    uk: t("uk"),
    global: t("global"),
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.container,
        { paddingTop: insets.top + 16, paddingBottom: 100 + insets.bottom },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.pageTitle, { color: colors.text }]}>{t("trends")}</Text>
        <View style={[styles.liveBadge, { backgroundColor: "#EF4444" }]}>
          <Text style={styles.liveText}>{t("live")}</Text>
        </View>
      </View>

      {/* Country Filter */}
      <View>
        <Text style={[styles.filterLabel, { color: colors.mutedForeground }]}>{t("countries")}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          {COUNTRIES.map((c) => (
            <TouchableOpacity
              key={c}
              style={[
                styles.filterChip,
                {
                  backgroundColor: selectedCountry === c ? colors.gold : colors.card,
                  borderColor: selectedCountry === c ? colors.gold : colors.border,
                  borderRadius: 20,
                },
              ]}
              onPress={() => setSelectedCountry(c)}
              activeOpacity={0.75}
            >
              <Text style={[styles.filterChipText, { color: selectedCountry === c ? "#090909" : colors.text }]}>
                {countryLabels[c]}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Category Filter */}
      <View>
        <Text style={[styles.filterLabel, { color: colors.mutedForeground }]}>{t("categories")}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          {CATEGORIES.map((c) => (
            <TouchableOpacity
              key={c}
              style={[
                styles.filterChip,
                {
                  backgroundColor: selectedCategory === c ? colors.surfaceElevated : colors.card,
                  borderColor: selectedCategory === c ? colors.gold + "66" : colors.border,
                  borderRadius: 20,
                },
              ]}
              onPress={() => setSelectedCategory(c)}
              activeOpacity={0.75}
            >
              <Text style={[styles.filterChipText, { color: selectedCategory === c ? colors.gold : colors.text }]}>
                {categoryLabels[c]}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Trending Hashtags */}
      <View>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t("trendingNow")}</Text>
        <View style={styles.tagsGrid}>
          {hashtags.map((tag, idx) => (
            <TouchableOpacity
              key={tag + idx}
              style={[
                styles.tagChip,
                {
                  backgroundColor: copiedTag === tag ? colors.success + "18" : colors.card,
                  borderColor: copiedTag === tag ? colors.success + "44" : colors.border,
                  borderRadius: 20,
                },
              ]}
              onPress={() => handleCopyTag(tag)}
              activeOpacity={0.75}
            >
              <Text style={[styles.tagText, { color: copiedTag === tag ? colors.success : colors.gold }]}>{tag}</Text>
              {idx < 3 && (
                <View style={[styles.hotBadge, { backgroundColor: "#EF4444" }]}>
                  <Text style={styles.hotText}>HOT</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Generate Button */}
      <TouchableOpacity style={styles.generateBtn} onPress={handleGenerate} activeOpacity={0.85}>
        <LinearGradient colors={["#C9A84C", "#F5C518"]} style={styles.generateGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
          <Feather name="zap" size={16} color="#090909" />
          <Text style={styles.generateText}>{t("generateHashtags")}</Text>
        </LinearGradient>
      </TouchableOpacity>

      {/* Generated Hashtags */}
      {generated.length > 0 && (
        <View style={[styles.generatedBox, { backgroundColor: colors.card, borderColor: colors.gold + "44", borderRadius: colors.radius }]}>
          <LinearGradient colors={["rgba(201,168,76,0.06)", "transparent"]} style={StyleSheet.absoluteFill} />
          <View style={styles.generatedHeader}>
            <Feather name="zap" size={14} color={colors.gold} />
            <Text style={[styles.generatedTitle, { color: colors.text }]}>AI Generated Hashtags</Text>
          </View>
          <View style={styles.tagsGrid}>
            {generated.map((tag, idx) => (
              <TouchableOpacity
                key={tag + idx}
                style={[
                  styles.tagChip,
                  {
                    backgroundColor: copiedTag === tag ? colors.success + "18" : colors.surfaceElevated,
                    borderColor: copiedTag === tag ? colors.success + "44" : colors.gold + "33",
                    borderRadius: 20,
                  },
                ]}
                onPress={() => handleCopyTag(tag)}
                activeOpacity={0.75}
              >
                <Text style={[styles.tagText, { color: copiedTag === tag ? colors.success : colors.gold }]}>{tag}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={[styles.tapHint, { color: colors.mutedForeground }]}>Tap any hashtag to copy</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 18,
    gap: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: "800",
  },
  liveBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  liveText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: 1,
  },
  filterLabel: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  filterRow: {
    flexDirection: "row",
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: "600",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 10,
  },
  tagsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tagChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
  },
  tagText: {
    fontSize: 13,
    fontWeight: "600",
  },
  hotBadge: {
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
  },
  hotText: {
    fontSize: 8,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: 0.5,
  },
  generateBtn: {
    borderRadius: 14,
    overflow: "hidden",
  },
  generateGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
  },
  generateText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#090909",
  },
  generatedBox: {
    padding: 16,
    borderWidth: 1,
    gap: 12,
    overflow: "hidden",
  },
  generatedHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  generatedTitle: {
    fontSize: 14,
    fontWeight: "700",
  },
  tapHint: {
    fontSize: 11,
    textAlign: "center",
  },
});
