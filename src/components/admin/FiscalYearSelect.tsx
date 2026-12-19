'use client'

import React, { useMemo } from 'react'
import { SelectInput, useField, useFormFields } from '@payloadcms/ui'
import type { TextFieldClientComponent } from 'payload'

export const FiscalYearSelect: TextFieldClientComponent = ({ field, path }) => {
  const { value, setValue } = useField<string>({ path })
  const publishedDate = useFormFields(([fields]) => fields.publishedDate?.value as string | undefined)

  const options = useMemo(() => {
    const nowBE = new Date().getFullYear() + 543
    const set = new Set<number>([nowBE + 1, nowBE, nowBE - 1])

    // ถ้ามีการลง "วันที่ประกาศ" ให้เพิ่ม พ.ศ. ของวันที่นั้น และ พ.ศ.+1 มารอไว้เสมอ
    if (publishedDate) {
      const d = new Date(publishedDate)
      if (!isNaN(d.getTime())) {
        const pubBE = d.getFullYear() + 543
        set.add(pubBE)
        set.add(pubBE + 1)
      }
    }

    // คงค่าเดิมที่เคยบันทึกไว้
    if (value && /^\d{4}$/.test(value.trim())) {
      set.add(Number(value.trim()))
    }

    return Array.from(set)
      .sort((a, b) => b - a)
      .map((y) => ({ label: String(y), value: String(y) }))
  }, [publishedDate, value])

  return (
    <div className="field-type" style={{ flex: '1 1 0', minWidth: 0, '--field-width': field.admin?.width || '25%' } as React.CSSProperties}>
      <SelectInput
        path={path}
        name={field.name}
        label={field.label || 'ปีงบประมาณ (พ.ศ.)'}
        required={field.required}
        options={options}
        value={value || options[0]?.value || ''}
        isClearable={false}
        onChange={(selected) => {
          const next = Array.isArray(selected) ? selected[0]?.value : selected?.value
          if (typeof next === 'string') setValue(next)
        }}
      />
    </div>
  )
}