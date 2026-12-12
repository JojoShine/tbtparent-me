'use client'

import { Select } from '@base-ui/react/select'
import { Check, ChevronDown } from 'lucide-react'
import { inputStyle, labelStyle } from '@/lib/admin-utils'
import styles from './AdminSelect.module.css'

const triggerStyle = { ...inputStyle, outline: undefined }

export default function AdminSelect({ id, label, options, value, fallbackValue = null, onValueChange, disabled }) {
  const selectedValue = options.some(option => option.value === value) ? value : fallbackValue

  return (
    <Select.Root id={id} items={options} value={selectedValue} onValueChange={onValueChange} disabled={disabled} modal={false}>
      <Select.Label style={labelStyle}>{label}</Select.Label>
      <Select.Trigger className={styles.trigger} style={triggerStyle}>
        <Select.Value className={styles.value} />
        <Select.Icon className={styles.icon} aria-hidden="true">
          <ChevronDown size={16} />
        </Select.Icon>
      </Select.Trigger>

      <Select.Portal>
        <Select.Positioner className={styles.positioner} align="start" sideOffset={4} alignItemWithTrigger={false}>
          <Select.Popup className={styles.popup}>
            <Select.List aria-label={label} className={styles.list}>
              {options.map(option => (
                <Select.Item key={option.value} value={option.value} disabled={option.disabled} className={styles.option}>
                  <Select.ItemText>{option.label}</Select.ItemText>
                  <Select.ItemIndicator aria-hidden="true"><Check size={16} /></Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  )
}
