import React, { useCallback, useEffect, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  CONTACT_SORT_OPTIONS,
  useSortState,
  type TrustedContact,
} from '@saferoute/shared';
import {
  ActionButton,
  SafetyBadge,
  SortFilterBar,
  StateBanner,
  SurfaceCard,
} from '@saferoute/ui';
import { useAppContext } from '../context/AppContext';

export function ContactsScreen() {
  const { api, mode, palette } = useAppContext();
  const [contacts, setContacts] = useState<TrustedContact[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [relationship, setRelationship] = useState('Family');
  const [isPrimary, setIsPrimary] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { sortBy, ascending, order, onSortChanged } = useSortState(
    'is_primary_emergency',
    false
  );

  const loadContacts = useCallback(async () => {
    setError(null);
    try {
      const res = await api.fetchContacts({ sortBy, order });
      setContacts(res.contacts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load contacts');
    }
  }, [api, sortBy, order]);

  useEffect(() => {
    loadContacts();
  }, [loadContacts]);

  const handleToggle = async (
    id: number,
    patch: {
      isPrimaryEmergency?: boolean;
      canViewLiveLocation?: boolean;
      notifyOnSos?: boolean;
    }
  ) => {
    await api.updateContactPermissions(id, patch);
    await loadContacts();
  };

  const handleAdd = async () => {
    if (!name.trim() || !phone.trim()) return;
    await api.addContact({
      name: name.trim(),
      phone: phone.trim(),
      relationship: relationship.trim() || 'Contact',
      isPrimaryEmergency: isPrimary,
      canViewLiveLocation: true,
      notifyOnSos: true,
    });
    setName('');
    setPhone('');
    setModalOpen(false);
    await loadContacts();
  };

  return (
    <View style={[styles.screen, { backgroundColor: palette.canvas }]}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.container}
      >
        <ActionButton
          label="+ Add Trusted Contact"
          fullWidth
          mode={mode}
          onPress={() => setModalOpen(true)}
        />

        <SortFilterBar
          label="Sort Contacts"
          options={CONTACT_SORT_OPTIONS}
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
            onAction={loadContacts}
            mode={mode}
          />
        ) : null}

        {contacts.map((c) => (
          <SurfaceCard
            key={c.id}
            mode={mode}
            highlightTone={c.isPrimaryEmergency ? 'safe' : undefined}
          >
            <View style={styles.header}>
              <View>
                <Text style={[styles.name, { color: palette.text }]}>
                  {c.name}
                </Text>
                <Text style={[styles.sub, { color: palette.mutedText }]}>
                  {c.relationship} • {c.phone}
                </Text>
              </View>
              {c.isPrimaryEmergency ? (
                <SafetyBadge label="PRIMARY SOS" tone="safe" mode={mode} compact />
              ) : null}
            </View>

            <View style={styles.switchRow}>
              <Text style={[styles.switchLabel, { color: palette.text }]}>
                Primary Emergency Contact
              </Text>
              <Switch
                value={c.isPrimaryEmergency}
                onValueChange={(v) =>
                  handleToggle(c.id, { isPrimaryEmergency: v })
                }
              />
            </View>
            <View style={styles.switchRow}>
              <Text style={[styles.switchLabel, { color: palette.text }]}>
                Notify on SOS
              </Text>
              <Switch
                value={c.notifyOnSos}
                onValueChange={(v) => handleToggle(c.id, { notifyOnSos: v })}
              />
            </View>
            <View style={styles.switchRow}>
              <Text style={[styles.switchLabel, { color: palette.text }]}>
                View Live Location
              </Text>
              <Switch
                value={c.canViewLiveLocation}
                onValueChange={(v) =>
                  handleToggle(c.id, { canViewLiveLocation: v })
                }
              />
            </View>

            <View style={styles.delWrap}>
              <ActionButton
                label="Remove Contact"
                variant="outline"
                compact
                mode={mode}
                onPress={async () => {
                  await api.deleteContact(c.id);
                  await loadContacts();
                }}
              />
            </View>
          </SurfaceCard>
        ))}
      </ScrollView>

      <Modal visible={modalOpen} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <SurfaceCard mode={mode} padding={18}>
            <Text style={[styles.modalTitle, { color: palette.text }]}>
              Add Trusted Contact
            </Text>
            <TextInput
              placeholder="Contact Name"
              placeholderTextColor={palette.mutedText}
              value={name}
              onChangeText={setName}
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
              placeholder="Phone Number"
              placeholderTextColor={palette.mutedText}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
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
              placeholder="Relationship (e.g. Mother, Colleague)"
              placeholderTextColor={palette.mutedText}
              value={relationship}
              onChangeText={setRelationship}
              style={[
                styles.input,
                {
                  backgroundColor: palette.subtleSurface,
                  borderColor: palette.hairline,
                  color: palette.text,
                },
              ]}
            />
            <View style={styles.switchRow}>
              <Text style={[styles.switchLabel, { color: palette.text }]}>
                Set as Primary SOS Contact
              </Text>
              <Switch value={isPrimary} onValueChange={setIsPrimary} />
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
                label="Add Contact"
                compact
                mode={mode}
                onPress={handleAdd}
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  name: {
    fontSize: 15,
    fontWeight: '800',
  },
  sub: {
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  switchLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  delWrap: {
    marginTop: 8,
    alignItems: 'flex-end',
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
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 10,
  },
});
