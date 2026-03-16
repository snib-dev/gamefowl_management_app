import React, { useState } from 'react'
import {
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker'
import { Ionicons } from '@expo/vector-icons'
import { Colors } from '../src/constants'

// Converts ISO string (YYYY-MM-DD) → display string (MM/DD/YYYY)
export function isoToDisplay(iso: string): string {
  if (!iso) return ''
  const [y, m, d] = iso.split('-')
  if (!y || !m || !d) return iso
  return `${m}/${d}/${y}`
}

// Converts display string (MM/DD/YYYY) → ISO string (YYYY-MM-DD)
export function displayToISO(display: string): string {
  if (!display) return ''
  const [m, d, y] = display.split('/')
  if (!y || !m || !d) return display
  return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`
}

// Parses an ISO string to a Date object, returns today if invalid
function isoToDate(iso: string): Date {
  const d = new Date(iso + 'T00:00:00')
  return isNaN(d.getTime()) ? new Date() : d
}

interface Props {
  label: string
  value: string        // ISO format YYYY-MM-DD
  onChange: (iso: string) => void
  optional?: boolean
  disableFuture?: boolean  // pass true to block future dates (e.g. birth date)
}

export default function DatePickerField({ label, value, onChange, optional, disableFuture }: Props) {
  const [showPicker, setShowPicker] = useState(false)
  const [tempDate, setTempDate] = useState<Date>(isoToDate(value))

  const displayValue = value ? isoToDisplay(value) : ''

  function handleChange(_event: DateTimePickerEvent, selected?: Date) {
    if (Platform.OS === 'android') {
      setShowPicker(false)
      if (selected) {
        const iso = selected.toISOString().split('T')[0]
        onChange(iso)
      }
    } else {
      if (selected) setTempDate(selected)
    }
  }

  function confirmIOS() {
    const iso = tempDate.toISOString().split('T')[0]
    onChange(iso)
    setShowPicker(false)
  }

  function clearDate() {
    onChange('')
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        {label}{optional ? '' : ' *'}
      </Text>
      <TouchableOpacity
        style={styles.input}
        onPress={() => {
          setTempDate(isoToDate(value || new Date().toISOString().split('T')[0]))
          setShowPicker(true)
        }}
        activeOpacity={0.7}
      >
        <Ionicons name="calendar-outline" size={16} color={Colors.subText} />
        <Text style={[styles.inputText, !displayValue && styles.placeholder]}>
          {displayValue || 'MM/DD/YYYY'}
        </Text>
        {value && optional && (
          <TouchableOpacity onPress={clearDate} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Ionicons name="close-circle" size={16} color={Colors.subText} />
          </TouchableOpacity>
        )}
      </TouchableOpacity>

      {/* Android: inline picker shown directly */}
      {Platform.OS === 'android' && showPicker && (
        <DateTimePicker
          value={isoToDate(value || new Date().toISOString().split('T')[0])}
          mode="date"
          display="default"
          onChange={handleChange}
          maximumDate={disableFuture ? new Date() : undefined}
        />
      )}

      {/* iOS: modal with confirm/cancel */}
      {Platform.OS === 'ios' && (
        <Modal
          transparent
          visible={showPicker}
          animationType="slide"
          onRequestClose={() => setShowPicker(false)}
        >
          <TouchableOpacity
            style={styles.backdrop}
            activeOpacity={1}
            onPress={() => setShowPicker(false)}
          />
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setShowPicker(false)}>
                <Text style={styles.cancelBtn}>Cancel</Text>
              </TouchableOpacity>
              <Text style={styles.modalTitle}>{label}</Text>
              <TouchableOpacity onPress={confirmIOS}>
                <Text style={styles.confirmBtn}>Done</Text>
              </TouchableOpacity>
            </View>
            <DateTimePicker
              value={tempDate}
              mode="date"
              display="spinner"
              onChange={handleChange}
              maximumDate={disableFuture ? new Date() : undefined}
              style={styles.spinner}
            />
          </View>
        </Modal>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { gap: 6 },
  label: { fontSize: 13, fontWeight: '600', color: Colors.text },
  input: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  inputText: { flex: 1, fontSize: 15, color: Colors.text },
  placeholder: { color: Colors.subText },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  modalSheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingBottom: 32,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalTitle: { fontSize: 15, fontWeight: '700', color: Colors.text },
  cancelBtn: { fontSize: 15, color: Colors.subText },
  confirmBtn: { fontSize: 15, fontWeight: '700', color: Colors.accent },
  spinner: { width: '100%' },
})
