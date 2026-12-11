import React, { useCallback, useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  formatRelativeTime,
  getReportStatusTone,
  getSeverityTone,
  REPORT_SORT_OPTIONS,
  useSortState,
  type SafetyReport,
} from '@saferoute/shared';
import {
  ActionButton,
  SafetyBadge,
  SortFilterBar,
  StateBanner,
  SurfaceCard,
} from '@saferoute/ui';
import { useAppContext } from '../context/AppContext';

const CATEGORIES = [
  'poor_lighting',
  'road_hazard',
  'suspicious_activity',
  'harassment',
  'unsafe_area',
] as const;

const SEVERITIES = ['low', 'medium', 'high', 'critical'] as const;

export function ReportsScreen() {
  const { api, currentLocation, user, mode, palette } = useAppContext();
  const [reports, setReports] = useState<SafetyReport[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [locationName, setLocationName] = useState(
    user?.homeArea || 'Indiranagar Corridor'
  );
  const [category, setCategory] = useState<string>('poor_lighting');
  const [severity, setSeverity] = useState<string>('high');
  const [error, setError] = useState<string | null>(null);
  const { sortBy, ascending, order, onSortChanged } = useSortState(
    'created_at',
    false
  );

  const loadReports = useCallback(async () => {
    setError(null);
    try {
      const res = await api.fetchReports({
        sortBy,
        order,
        lat: currentLocation.latitude,
        lng: currentLocation.longitude,
      });
      setReports(res.reports);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load reports');
    }
  }, [api, sortBy, order, currentLocation]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const handleUpvote = async (id: number) => {
    await api.upvoteReport(id);
    await loadReports();
  };

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim()) return;
    await api.submitReport({
      title: title.trim(),
      description: description.trim(),
      category,
      severity,
      locationName: locationName.trim(),
      latitude: currentLocation.latitude,
      longitude: currentLocation.longitude,
    });
    setTitle('');
    setDescription('');
    setModalOpen(false);
    await loadReports();
  };

  return (
    <View style={[styles.screen, { backgroundColor: palette.canvas }]}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.container}
      >
        <ActionButton
          label="+ Report Urban Hazard"
          fullWidth
          mode={mode}
          onPress={() => setModalOpen(true)}
        />

        <SortFilterBar
          label="Sort Reports"
          options={REPORT_SORT_OPTIONS}
          selectedKey={sortBy}
          ascending={ascending}
          onSortChanged={onSortChanged}
          mode={mode}
        />

        {error ? (
          <StateBanner
            kind="error"
            message={error}
            actionLabel="Retry"
            onAction={loadReports}
            mode={mode}
          />
        ) : null}

        {reports.map((rep) => (
          <SurfaceCard key={rep.id} mode={mode}>
            <View style={styles.badgeRow}>
              <SafetyBadge
                label={rep.severity.toUpperCase()}
                tone={getSeverityTone(rep.severity)}
                mode={mode}
                compact
              />
              <SafetyBadge
                label={rep.status.toUpperCase()}
                tone={getReportStatusTone(rep.status)}
                mode={mode}
                compact
              />
            </View>
            <Text style={[styles.title, { color: palette.text }]}>
              {rep.title}
            </Text>
            <Text style={[styles.desc, { color: palette.mutedText }]}>
              {rep.description}
            </Text>
            <Text style={[styles.meta, { color: palette.mutedText }]}>
              {rep.location_name} •{' '}
              {(rep.distance_km ?? 0).toFixed(2)} km •{' '}
              {formatRelativeTime(rep.created_at)}
            </Text>
            <ActionButton
              label={`Confirm Report (${rep.upvotes})`}
              variant="outline"
              compact
              mode={mode}
              onPress={() => handleUpvote(rep.id)}
            />
          </SurfaceCard>
        ))}
      </ScrollView>

      <Modal visible={modalOpen} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <SurfaceCard mode={mode} padding={18}>
            <Text style={[styles.modalTitle, { color: palette.text }]}>
              Submit Safety Report
            </Text>
            <TextInput
              placeholder="Short hazard title"
              placeholderTextColor={palette.mutedText}
              value={title}
              onChangeText={setTitle}
              style={[
                styles.input,
                {
                  backgroundColor: palette.subtleSurface,
                  borderColor: palette.hairline,
                  color: palette.text,
                },
              ]}
            />
            <TextInput
              placeholder="Location / landmark"
              placeholderTextColor={palette.mutedText}
              value={locationName}
              onChangeText={setLocationName}
              style={[
                styles.input,
                {
                  backgroundColor: palette.subtleSurface,
                  borderColor: palette.hairline,
                  color: palette.text,
                },
              ]}
            />
            <TextInput
              placeholder="Describe the safety hazard…"
              placeholderTextColor={palette.mutedText}
              value={description}
              onChangeText={setDescription}
              multiline
              style={[
                styles.textArea,
                {
                  backgroundColor: palette.subtleSurface,
                  borderColor: palette.hairline,
                  color: palette.text,
                },
              ]}
            />

            <Text style={[styles.chipTitle, { color: palette.mutedText }]}>
              Category
            </Text>
            <View style={styles.chipWrap}>
              {CATEGORIES.map((c) => (
                <Pressable
                  key={c}
                  onPress={() => setCategory(c)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor:
                        category === c
                          ? palette.safeContainer
                          : palette.subtleSurface,
                      borderColor:
                        category === c ? palette.safe : palette.hairline,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: '700',
                      color: category === c ? palette.safe : palette.mutedText,
                    }}
                  >
                    {c.replace(/_/g, ' ')}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={[styles.chipTitle, { color: palette.mutedText }]}>
              Severity
            </Text>
            <View style={styles.chipWrap}>
              {SEVERITIES.map((s) => (
                <Pressable
                  key={s}
                  onPress={() => setSeverity(s)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor:
                        severity === s
                          ? palette.cautionContainer
                          : palette.subtleSurface,
                      borderColor:
                        severity === s ? palette.caution : palette.hairline,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: '700',
                      color:
                        severity === s ? palette.caution : palette.mutedText,
                    }}
                  >
                    {s.toUpperCase()}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.modalActions}>
              <ActionButton
                label="Cancel"
                variant="outline"
                compact
                mode={mode}
                onPress={() => setModalOpen(false)}
              />
              <ActionButton
                label="Submit Report"
                compact
                mode={mode}
                onPress={handleSubmit}
              />
            </View>
          </SurfaceCard>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  container: {
    padding: 16,
    gap: 12,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  title: {
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 4,
  },
  desc: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 6,
  },
  meta: {
    fontSize: 12,
    fontVariant: ['tabular-nums'],
    marginBottom: 10,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(10,17,28,0.72)',
    justifyContent: 'center',
    padding: 16,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 12,
  },
  input: {
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    marginBottom: 10,
    fontSize: 14,
  },
  textArea: {
    minHeight: 74,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginBottom: 10,
    fontSize: 14,
    textAlignVertical: 'top',
  },
  chipTitle: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 6,
  },
});
