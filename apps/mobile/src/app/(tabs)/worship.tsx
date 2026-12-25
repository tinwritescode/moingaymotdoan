import { normalizeSearch } from "@moingaymotdoan/core/moods";
import {
  firstLyricLine,
  hasProgramItem,
  matchesHymn,
  matchesKtdd,
  moveProgramItem,
  parseProgramStorage,
  PROGRAM_STORAGE_KEY,
  removeProgramItem,
  toggleProgramItem,
  WORSHIP_TABS,
  type Hymn,
  type ProgramItem,
  type ResponsiveReading,
  type TvchhSong,
  type WorshipSlide,
  type WorshipTab,
} from "@moingaymotdoan/core/worship";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Music, Search, WifiOff, X } from "lucide-react-native";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ListRenderItemInfo,
} from "react-native";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { readStorage, writeStorage } from "../../adapters";
import { EmptyState, PillTabBar, Screen, SectionHeader, Skeleton } from "../../components/ui";
import {
  assembleProgramSlides,
  countThanhCaByCategory,
  DEFAULT_LYRIC_FONT_INDEX,
  LYRIC_FONT_SIZES,
  ProgramTabView,
  TinDieuView,
  WORSHIP_TAB_DEFAULT_COUNTS,
  WorshipDetailModal,
  WorshipSlidesModal,
  type WorshipDetailTarget,
} from "../../components/worship";
import { useContentClient, useLocale, useTheme } from "../../providers";

type SelectableKind = "thanh-ca" | "tvchh" | "doi-dap";
type SelectedItem = { kind: SelectableKind; number: number };

export default function WorshipTabScreen() {
  const { palette, font, isDark } = useTheme();
  const { locale, t } = useLocale();
  const client = useContentClient();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState<WorshipTab>("thanh-ca");
  const [search, setSearch] = useState("");
  const [tcCategory, setTcCategory] = useState("all");
  const [ktddCategory, setKtddCategory] = useState("all");
  const [fontIdx, setFontIdx] = useState(DEFAULT_LYRIC_FONT_INDEX);

  const [program, setProgram] = useState<ProgramItem[]>(() =>
    parseProgramStorage(readStorage(PROGRAM_STORAGE_KEY)),
  );
  const [programBusy, setProgramBusy] = useState(false);

  const [selected, setSelected] = useState<SelectedItem | null>(null);
  const [slides, setSlides] = useState<WorshipSlide[] | null>(null);
  const resumeSelectedRef = useRef<SelectedItem | null>(null);
  const modalTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (modalTimerRef.current) clearTimeout(modalTimerRef.current);
    };
  }, []);

  /**
   * Opens full-screen slides without stacking two simultaneous native Modals on iOS.
   * Remembers the open hymn/reading so closing slides restores it seamlessly.
   */
  const openSlides = useCallback(
    (deck: WorshipSlide[]) => {
      if (deck.length === 0) return;
      if (modalTimerRef.current) {
        clearTimeout(modalTimerRef.current);
        modalTimerRef.current = null;
      }
      if (selected) {
        resumeSelectedRef.current = selected;
        setSelected(null);
        const delay = Platform.OS === "ios" ? 260 : 0;
        if (delay > 0) {
          modalTimerRef.current = setTimeout(() => {
            setSlides(deck);
          }, delay);
        } else {
          setSlides(deck);
        }
        return;
      }
      resumeSelectedRef.current = null;
      setSlides(deck);
    },
    [selected],
  );

  const closeSlides = useCallback(() => {
    if (modalTimerRef.current) {
      clearTimeout(modalTimerRef.current);
      modalTimerRef.current = null;
    }
    setSlides(null);
    const toRestore = resumeSelectedRef.current;
    resumeSelectedRef.current = null;
    if (toRestore) {
      const delay = Platform.OS === "ios" ? 220 : 0;
      if (delay > 0) {
        modalTimerRef.current = setTimeout(() => {
          setSelected(toRestore);
        }, delay);
      } else {
        setSelected(toRestore);
      }
    }
  }, []);

  const updateProgram = useCallback((next: ProgramItem[]) => {
    setProgram(next);
    writeStorage(PROGRAM_STORAGE_KEY, JSON.stringify(next));
  }, []);

  const handleToggleProgram = useCallback(
    (item: ProgramItem) => {
      setProgram((prev) => {
        const next = toggleProgramItem(prev, item);
        writeStorage(PROGRAM_STORAGE_KEY, JSON.stringify(next));
        return next;
      });
    },
    [],
  );

  const handleMoveProgram = useCallback((index: number, delta: -1 | 1) => {
    setProgram((prev) => {
      const next = moveProgramItem(prev, index, delta);
      writeStorage(PROGRAM_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const handleRemoveProgram = useCallback((id: string) => {
    setProgram((prev) => {
      const next = removeProgramItem(prev, id);
      writeStorage(PROGRAM_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const handleClearProgram = useCallback(() => {
    updateProgram([]);
  }, [updateProgram]);

  const stepFont = useCallback((delta: -1 | 1) => {
    setFontIdx((cur) => Math.min(LYRIC_FONT_SIZES.length - 1, Math.max(0, cur + delta)));
  }, []);

  // Lazy-load each worship dataset on demand via React Query + ContentClient.
  const thanhCaQuery = useQuery({
    queryKey: ["worship", "thanh-ca"] as const,
    queryFn: () => client.getThanhCa(),
    enabled: activeTab === "thanh-ca" || selected?.kind === "thanh-ca",
    staleTime: Infinity,
  });

  const tvchhQuery = useQuery({
    queryKey: ["worship", "tvchh"] as const,
    queryFn: () => client.getTvchh(),
    enabled: activeTab === "tvchh" || selected?.kind === "tvchh",
    staleTime: Infinity,
  });

  const ktddQuery = useQuery({
    queryKey: ["worship", "doi-dap"] as const,
    queryFn: () => client.getKtdd(),
    enabled: activeTab === "doi-dap" || selected?.kind === "doi-dap",
    staleTime: Infinity,
  });

  const tinDieuQuery = useQuery({
    queryKey: ["worship", "tin-dieu"] as const,
    queryFn: () => client.getTinDieu(),
    enabled: activeTab === "tin-dieu",
    staleTime: Infinity,
  });

  const switchTab = useCallback((next: WorshipTab) => {
    setActiveTab(next);
    setSearch("");
  }, []);

  const tabItems = useMemo(
    () =>
      WORSHIP_TABS.map((id) => {
        let count: number;
        if (id === "chuong-trinh") count = program.length;
        else if (id === "thanh-ca") count = thanhCaQuery.data?.songs.length ?? WORSHIP_TAB_DEFAULT_COUNTS["thanh-ca"];
        else if (id === "tvchh") count = tvchhQuery.data?.songs.length ?? WORSHIP_TAB_DEFAULT_COUNTS.tvchh;
        else if (id === "doi-dap") count = ktddQuery.data?.readings.length ?? WORSHIP_TAB_DEFAULT_COUNTS["doi-dap"];
        else count = tinDieuQuery.data?.creed.clauses.length ?? WORSHIP_TAB_DEFAULT_COUNTS["tin-dieu"];
        return {
          id,
          label: t.worship.tabs[id].short,
          count,
        };
      }),
    [
      program.length,
      thanhCaQuery.data,
      tvchhQuery.data,
      ktddQuery.data,
      tinDieuQuery.data,
      t.worship.tabs,
    ],
  );

  const normalizedQuery = useMemo(() => normalizeSearch(search), [search]);

  const tcCategoryCounts = useMemo(
    () => (thanhCaQuery.data ? countThanhCaByCategory(thanhCaQuery.data.songs) : new Map<string, number>()),
    [thanhCaQuery.data],
  );

  const filteredTc = useMemo(() => {
    const songs = thanhCaQuery.data?.songs ?? [];
    return songs.filter(
      (s) => (tcCategory === "all" || s.categoryRoman === tcCategory) && matchesHymn(s, normalizedQuery),
    );
  }, [thanhCaQuery.data, tcCategory, normalizedQuery]);

  const filteredTv = useMemo(() => {
    const songs = tvchhQuery.data?.songs ?? [];
    return songs.filter((s) => matchesHymn(s, normalizedQuery));
  }, [tvchhQuery.data, normalizedQuery]);

  const filteredKtdd = useMemo(() => {
    const readings = ktddQuery.data?.readings ?? [];
    return readings.filter(
      (r) => (ktddCategory === "all" || r.category === ktddCategory) && matchesKtdd(r, normalizedQuery),
    );
  }, [ktddQuery.data, ktddCategory, normalizedQuery]);

  // Resolve the currently open detail modal item with prev/next siblings.
  const detailTarget = useMemo<WorshipDetailTarget | null>(() => {
    if (!selected) return null;
    if (selected.kind === "thanh-ca" && thanhCaQuery.data) {
      const list = thanhCaQuery.data.songs;
      const idx = list.findIndex((s) => s.number === selected.number);
      if (idx < 0) return null;
      return {
        kind: "thanh-ca",
        song: list[idx],
        prev: idx > 0 ? list[idx - 1] : null,
        next: idx < list.length - 1 ? list[idx + 1] : null,
      };
    }
    if (selected.kind === "tvchh" && tvchhQuery.data) {
      const list = tvchhQuery.data.songs;
      const idx = list.findIndex((s) => s.number === selected.number);
      if (idx < 0) return null;
      return {
        kind: "tvchh",
        song: list[idx],
        prev: idx > 0 ? list[idx - 1] : null,
        next: idx < list.length - 1 ? list[idx + 1] : null,
      };
    }
    if (selected.kind === "doi-dap" && ktddQuery.data) {
      const list = ktddQuery.data.readings;
      const idx = list.findIndex((r) => r.number === selected.number);
      if (idx < 0) return null;
      return {
        kind: "doi-dap",
        reading: list[idx],
        prev: idx > 0 ? list[idx - 1] : null,
        next: idx < list.length - 1 ? list[idx + 1] : null,
      };
    }
    return null;
  }, [selected, thanhCaQuery.data, tvchhQuery.data, ktddQuery.data]);

  // Keep active tab aligned when jumping cross-dataset (e.g., TVCHH -> Thánh ca #ref).
  const handleSelectNumber = useCallback((kind: SelectableKind, number: number) => {
    setActiveTab(kind);
    setSelected({ kind, number });
  }, []);

  const handleOpenProgramItem = useCallback((item: ProgramItem) => {
    if (item.kind === "tin-dieu") {
      setSelected(null);
      setActiveTab("tin-dieu");
      return;
    }
    setActiveTab(item.kind);
    setSelected({ kind: item.kind, number: item.number });
  }, []);

  const handlePresentProgram = useCallback(async () => {
    if (program.length === 0 || programBusy) return;
    setProgramBusy(true);
    try {
      const needTc = program.some((i) => i.kind === "thanh-ca");
      const needTv = program.some((i) => i.kind === "tvchh");
      const needKt = program.some((i) => i.kind === "doi-dap");
      const needTd = program.some((i) => i.kind === "tin-dieu");

      const [thanhCa, tvchh, ktdd, tinDieu] = await Promise.all([
        needTc
          ? queryClient.fetchQuery({
              queryKey: ["worship", "thanh-ca"] as const,
              queryFn: () => client.getThanhCa(),
              staleTime: Infinity,
            })
          : Promise.resolve(undefined),
        needTv
          ? queryClient.fetchQuery({
              queryKey: ["worship", "tvchh"] as const,
              queryFn: () => client.getTvchh(),
              staleTime: Infinity,
            })
          : Promise.resolve(undefined),
        needKt
          ? queryClient.fetchQuery({
              queryKey: ["worship", "doi-dap"] as const,
              queryFn: () => client.getKtdd(),
              staleTime: Infinity,
            })
          : Promise.resolve(undefined),
        needTd
          ? queryClient.fetchQuery({
              queryKey: ["worship", "tin-dieu"] as const,
              queryFn: () => client.getTinDieu(),
              staleTime: Infinity,
            })
          : Promise.resolve(undefined),
      ]);

      const deck = assembleProgramSlides(
        program,
        { thanhCa, tvchh, ktdd, tinDieu },
        { leader: t.worship.leaderLabel, congregation: t.worship.congregationLabel },
      );
      if (deck.length > 0) {
        openSlides(deck);
      }
    } catch {
      Alert.alert(
        t.worship.programHeading,
        locale === "en"
          ? "Could not load worship datasets. Please check your connection and try again."
          : "Không tải được dữ liệu thờ phượng. Vui lòng kiểm tra kết nối mạng và thử lại.",
      );
    } finally {
      setProgramBusy(false);
    }
  }, [program, programBusy, queryClient, client, t.worship, locale, openSlides]);

  // Dismiss modal if selected dataset fails to load.
  useEffect(() => {
    if (!selected) return;
    if (selected.kind === "thanh-ca" && thanhCaQuery.isError) setSelected(null);
    if (selected.kind === "tvchh" && tvchhQuery.isError) setSelected(null);
    if (selected.kind === "doi-dap" && ktddQuery.isError) setSelected(null);
  }, [selected, thanhCaQuery.isError, tvchhQuery.isError, ktddQuery.isError]);

  const activeChipText = isDark ? palette.paper : palette.card;

  const renderHymnRow = useCallback(
    ({ item }: ListRenderItemInfo<Hymn>) => {
      const inProg = hasProgramItem(program, `thanh-ca:${item.number}`);
      return (
        <Pressable
          onPress={() => setSelected({ kind: "thanh-ca", number: item.number })}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.rowCard,
            { backgroundColor: palette.card, borderColor: palette.rule },
            pressed && { borderColor: palette.accent, backgroundColor: palette.side },
          ]}
        >
          <View style={styles.rowTop}>
            <Text style={[styles.rowNumber, { color: palette.accent }]}>#{item.number}</Text>
            <Text
              numberOfLines={1}
              style={[
                styles.rowTitle,
                { color: palette.ink, fontFamily: font.nativeFamily.semibold },
              ]}
            >
              {item.title}
            </Text>
            {inProg ? (
              <View style={[styles.inProgDot, { backgroundColor: palette.side }]}>
                <Check size={12} color={palette.accent} />
              </View>
            ) : null}
          </View>
          <Text numberOfLines={1} style={[styles.rowSub, { color: palette.muted }]}>
            {firstLyricLine(item.stanzas) || item.category}
          </Text>
        </Pressable>
      );
    },
    [program, palette, font],
  );

  const renderTvchhRow = useCallback(
    ({ item }: ListRenderItemInfo<TvchhSong>) => {
      const inProg = hasProgramItem(program, `tvchh:${item.number}`);
      return (
        <Pressable
          onPress={() => setSelected({ kind: "tvchh", number: item.number })}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.rowCard,
            { backgroundColor: palette.card, borderColor: palette.rule },
            pressed && { borderColor: palette.accent, backgroundColor: palette.side },
          ]}
        >
          <View style={styles.rowTop}>
            <Text style={[styles.rowNumber, { color: palette.accent }]}>#{item.number}</Text>
            <Text
              numberOfLines={1}
              style={[
                styles.rowTitle,
                { color: palette.ink, fontFamily: font.nativeFamily.semibold },
              ]}
            >
              {item.title}
            </Text>
            {inProg ? (
              <View style={[styles.inProgDot, { backgroundColor: palette.side }]}>
                <Check size={12} color={palette.accent} />
              </View>
            ) : null}
          </View>
          <Text numberOfLines={1} style={[styles.rowSub, { color: palette.muted }]}>
            {firstLyricLine(item.stanzas)}
          </Text>
        </Pressable>
      );
    },
    [program, palette, font],
  );

  const renderKtddRow = useCallback(
    ({ item }: ListRenderItemInfo<ResponsiveReading>) => {
      const inProg = hasProgramItem(program, `doi-dap:${item.number}`);
      return (
        <Pressable
          onPress={() => setSelected({ kind: "doi-dap", number: item.number })}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.rowCard,
            { backgroundColor: palette.card, borderColor: palette.rule },
            pressed && { borderColor: palette.accent, backgroundColor: palette.side },
          ]}
        >
          <View style={styles.rowTop}>
            <Text style={[styles.rowNumber, { color: palette.accent }]}>#{item.code}</Text>
            <Text
              numberOfLines={1}
              style={[
                styles.rowTitle,
                { color: palette.ink, fontFamily: font.nativeFamily.semibold },
              ]}
            >
              {item.title}
            </Text>
            {inProg ? (
              <View style={[styles.inProgDot, { backgroundColor: palette.side }]}>
                <Check size={12} color={palette.accent} />
              </View>
            ) : null}
          </View>
          <Text numberOfLines={1} style={[styles.rowSub, { color: palette.muted }]}>
            {item.scriptureRefs.join(" · ")}
          </Text>
        </Pressable>
      );
    },
    [program, palette, font],
  );

  const sourceFooter = useMemo(
    () => (
      <View
        style={[
          styles.sourceFooter,
          { backgroundColor: palette.card, borderColor: palette.rule },
        ]}
      >
        <Text style={[styles.sourceText, { color: palette.muted }]}>{t.worship.sourceNote}</Text>
      </View>
    ),
    [palette, t.worship.sourceNote],
  );

  const renderLoadingList = () => (
    <View style={styles.skeletonList}>
      {Array.from({ length: 7 }).map((_, idx) => (
        <View
          key={idx}
          style={[styles.skeletonRow, { backgroundColor: palette.card, borderColor: palette.rule }]}
        >
          <Skeleton width="68%" height={16} />
          <Skeleton width="45%" height={12} style={{ marginTop: 8 }} />
        </View>
      ))}
    </View>
  );

  const renderErrorState = (onRetry: () => void) => (
    <EmptyState
      icon={<WifiOff size={22} color={palette.thap} />}
      title={locale === "en" ? "Unable to load library" : "Chưa tải được dữ liệu"}
      description={
        locale === "en"
          ? "Check your internet connection or download an offline pack in Settings."
          : "Hãy kiểm tra kết nối mạng hoặc tải gói đọc offline trong mục Tùy chỉnh."
      }
      actionLabel={locale === "en" ? "Retry" : "Thử lại"}
      onAction={onRetry}
      style={styles.stateBox}
    />
  );

  const searchBarVisible =
    activeTab === "thanh-ca" || activeTab === "tvchh" || activeTab === "doi-dap";

  const activeCountShown =
    activeTab === "thanh-ca"
      ? filteredTc.length
      : activeTab === "tvchh"
        ? filteredTv.length
        : filteredKtdd.length;

  const activeCountTotal =
    activeTab === "thanh-ca"
      ? thanhCaQuery.data?.songs.length ?? 0
      : activeTab === "tvchh"
        ? tvchhQuery.data?.songs.length ?? 0
        : ktddQuery.data?.readings.length ?? 0;

  return (
    <Screen padded={false}>
      {/* Header + 5-tab PillTabBar */}
      <View style={styles.topArea}>
        <SectionHeader
          kicker={t.worship.kicker}
          title={t.worship.heading}
          subtitle={t.worship.vietnameseNote || undefined}
          style={styles.header}
        />

        <PillTabBar
          items={tabItems}
          activeId={activeTab}
          onSelect={switchTab}
          contentContainerStyle={styles.tabBarContent}
        />

        {/* Category chips for Thánh ca & KT đối đáp */}
        {activeTab === "thanh-ca" && thanhCaQuery.data ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipBarContent}
            style={styles.chipBar}
          >
            <Pressable
              onPress={() => setTcCategory("all")}
              accessibilityRole="button"
              accessibilityState={{ selected: tcCategory === "all" }}
              style={[
                styles.catChip,
                {
                  backgroundColor: tcCategory === "all" ? palette.accent : palette.card,
                  borderColor: tcCategory === "all" ? palette.accent : palette.rule,
                },
              ]}
            >
              <Text
                style={[
                  styles.catChipText,
                  { color: tcCategory === "all" ? activeChipText : palette.muted },
                ]}
              >
                {t.worship.allCategories(thanhCaQuery.data.songs.length)}
              </Text>
            </Pressable>
            {thanhCaQuery.data.categories.map((cat) => {
              const count = tcCategoryCounts.get(cat.roman) ?? 0;
              if (count === 0) return null;
              const active = tcCategory === cat.roman;
              return (
                <Pressable
                  key={cat.roman}
                  onPress={() => setTcCategory(active ? "all" : cat.roman)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  style={[
                    styles.catChip,
                    {
                      backgroundColor: active ? palette.side : palette.card,
                      borderColor: active ? palette.accent : palette.rule,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.catChipText,
                      { color: active ? palette.accent : palette.muted },
                    ]}
                  >
                    {cat.title} ({count})
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        ) : null}

        {activeTab === "doi-dap" && ktddQuery.data ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipBarContent}
            style={styles.chipBar}
          >
            <Pressable
              onPress={() => setKtddCategory("all")}
              accessibilityRole="button"
              accessibilityState={{ selected: ktddCategory === "all" }}
              style={[
                styles.catChip,
                {
                  backgroundColor: ktddCategory === "all" ? palette.accent : palette.card,
                  borderColor: ktddCategory === "all" ? palette.accent : palette.rule,
                },
              ]}
            >
              <Text
                style={[
                  styles.catChipText,
                  { color: ktddCategory === "all" ? activeChipText : palette.muted },
                ]}
              >
                {t.worship.allCategories(ktddQuery.data.readings.length)}
              </Text>
            </Pressable>
            {ktddQuery.data.categories.map((cat) => {
              const active = ktddCategory === cat;
              return (
                <Pressable
                  key={cat}
                  onPress={() => setKtddCategory(active ? "all" : cat)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  style={[
                    styles.catChip,
                    {
                      backgroundColor: active ? palette.side : palette.card,
                      borderColor: active ? palette.accent : palette.rule,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.catChipText,
                      { color: active ? palette.accent : palette.muted },
                    ]}
                  >
                    {cat}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        ) : null}

        {/* Search input (kept outside FlatList to preserve keyboard focus while typing) */}
        {searchBarVisible ? (
          <View style={styles.searchSection}>
            <View
              style={[
                styles.searchWrap,
                { backgroundColor: palette.card, borderColor: palette.rule },
              ]}
            >
              <Search size={16} color={palette.muted} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder={
                  activeTab === "doi-dap"
                    ? t.worship.searchKtddPlaceholder
                    : t.worship.searchHymnPlaceholder
                }
                placeholderTextColor={palette.muted}
                accessibilityLabel={t.worship.searchLabel}
                returnKeyType="search"
                autoCorrect={false}
                style={[styles.searchInput, { color: palette.ink }]}
              />
              {search.length > 0 ? (
                <Pressable
                  onPress={() => setSearch("")}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={t.worship.clearSearchAria}
                  style={styles.clearBtn}
                >
                  <X size={16} color={palette.muted} />
                </Pressable>
              ) : null}
            </View>
            {activeCountTotal > 0 ? (
              <Text style={[styles.countText, { color: palette.muted }]}>
                {t.worship.showingCount(activeCountShown, activeCountTotal)}
              </Text>
            ) : null}
          </View>
        ) : null}
      </View>

      {/* Tab Content */}
      <View style={styles.body}>
        {activeTab === "thanh-ca" ? (
          thanhCaQuery.isLoading ? (
            renderLoadingList()
          ) : thanhCaQuery.isError ? (
            renderErrorState(() => void thanhCaQuery.refetch())
          ) : (
            <FlatList
              data={filteredTc}
              keyExtractor={(item) => `tc-${item.number}`}
              renderItem={renderHymnRow}
              contentContainerStyle={styles.listContent}
              keyboardShouldPersistTaps="handled"
              initialNumToRender={16}
              maxToRenderPerBatch={20}
              windowSize={9}
              removeClippedSubviews
              ListEmptyComponent={
                <EmptyState
                  icon={<Music size={22} color={palette.accent} />}
                  title={t.worship.emptyList}
                  style={styles.stateBox}
                />
              }
              ListFooterComponent={sourceFooter}
            />
          )
        ) : null}

        {activeTab === "tvchh" ? (
          tvchhQuery.isLoading ? (
            renderLoadingList()
          ) : tvchhQuery.isError ? (
            renderErrorState(() => void tvchhQuery.refetch())
          ) : (
            <FlatList
              data={filteredTv}
              keyExtractor={(item) => `tv-${item.number}`}
              renderItem={renderTvchhRow}
              contentContainerStyle={styles.listContent}
              keyboardShouldPersistTaps="handled"
              initialNumToRender={16}
              maxToRenderPerBatch={20}
              windowSize={9}
              removeClippedSubviews
              ListEmptyComponent={
                <EmptyState
                  icon={<Music size={22} color={palette.accent} />}
                  title={t.worship.emptyList}
                  style={styles.stateBox}
                />
              }
              ListFooterComponent={sourceFooter}
            />
          )
        ) : null}

        {activeTab === "doi-dap" ? (
          ktddQuery.isLoading ? (
            renderLoadingList()
          ) : ktddQuery.isError ? (
            renderErrorState(() => void ktddQuery.refetch())
          ) : (
            <FlatList
              data={filteredKtdd}
              keyExtractor={(item) => `ktdd-${item.number}`}
              renderItem={renderKtddRow}
              contentContainerStyle={styles.listContent}
              keyboardShouldPersistTaps="handled"
              initialNumToRender={16}
              maxToRenderPerBatch={20}
              windowSize={9}
              removeClippedSubviews
              ListEmptyComponent={
                <EmptyState
                  icon={<Music size={22} color={palette.accent} />}
                  title={t.worship.emptyList}
                  style={styles.stateBox}
                />
              }
              ListFooterComponent={sourceFooter}
            />
          )
        ) : null}

        {activeTab === "tin-dieu" ? (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollTabContent}
          >
            {tinDieuQuery.isLoading ? (
              renderLoadingList()
            ) : tinDieuQuery.isError || !tinDieuQuery.data ? (
              renderErrorState(() => void tinDieuQuery.refetch())
            ) : (
              <>
                <TinDieuView
                  dataset={tinDieuQuery.data}
                  fontIndex={fontIdx}
                  program={program}
                  onStepFont={stepFont}
                  onToggleProgram={handleToggleProgram}
                  onPresent={openSlides}
                />
                {sourceFooter}
              </>
            )}
          </ScrollView>
        ) : null}

        {activeTab === "chuong-trinh" ? (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollTabContent}
          >
            <ProgramTabView
              items={program}
              busy={programBusy}
              onOpen={handleOpenProgramItem}
              onMove={handleMoveProgram}
              onRemove={handleRemoveProgram}
              onClear={handleClearProgram}
              onPresentAll={() => void handlePresentProgram()}
            />
            {sourceFooter}
          </ScrollView>
        ) : null}
      </View>

      {/* Song / Responsive Reading Detail Modal */}
      <WorshipDetailModal
        target={detailTarget}
        fontIndex={fontIdx}
        program={program}
        onClose={() => setSelected(null)}
        onStepFont={stepFont}
        onToggleProgram={handleToggleProgram}
        onPresent={openSlides}
        onSelectNumber={handleSelectNumber}
      />

      {/* Full-screen Presentation Stage Modal */}
      <WorshipSlidesModal slides={slides} onClose={closeSlides} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  topArea: {
    paddingTop: SPACING.sm,
  },
  header: {
    paddingHorizontal: SPACING.pageGutter,
    marginBottom: SPACING.sm,
  },
  tabBarContent: {
    paddingHorizontal: SPACING.pageGutter,
    paddingBottom: SPACING.xs,
  },
  chipBar: {
    marginTop: SPACING.xxs,
  },
  chipBarContent: {
    paddingHorizontal: SPACING.pageGutter,
    gap: SPACING.xs,
    paddingVertical: SPACING.xxs,
  },
  catChip: {
    minHeight: 32,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADII.pill,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  catChipText: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12,
  },
  searchSection: {
    paddingHorizontal: SPACING.pageGutter,
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.xs,
    gap: 4,
  },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
    minHeight: SPACING.touchMin,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 14,
    paddingVertical: SPACING.xs,
  },
  clearBtn: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  countText: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 11,
    paddingHorizontal: SPACING.xxs,
  },
  body: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: SPACING.pageGutter,
    paddingTop: SPACING.xxs,
    paddingBottom: SPACING.xxl,
    gap: SPACING.xs,
  },
  scrollTabContent: {
    paddingHorizontal: SPACING.pageGutter,
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.xxl,
    gap: SPACING.md,
  },
  rowCard: {
    borderRadius: RADII.lg,
    borderWidth: StyleSheet.hairlineWidth * 2,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    gap: 3,
  },
  rowTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
  },
  rowNumber: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 12,
    fontVariant: ["tabular-nums"],
  },
  rowTitle: {
    flex: 1,
    fontSize: 16,
    lineHeight: 22,
  },
  inProgDot: {
    width: 22,
    height: 22,
    borderRadius: RADII.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  rowSub: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
  },
  skeletonList: {
    paddingHorizontal: SPACING.pageGutter,
    paddingTop: SPACING.xs,
    gap: SPACING.xs,
  },
  skeletonRow: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: SPACING.md,
  },
  stateBox: {
    marginHorizontal: SPACING.pageGutter,
    marginTop: SPACING.md,
  },
  sourceFooter: {
    marginTop: SPACING.lg,
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: SPACING.md,
  },
  sourceText: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
    lineHeight: 18,
  },
});
