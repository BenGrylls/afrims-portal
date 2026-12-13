import React from 'react'
import config from '@payload-config'
import type { ServerFunctionClient } from 'payload'
import { RootLayout, handleServerFunctions } from '@payloadcms/next/layouts'
import { importMap } from './admin/importMap.js'
import '@payloadcms/next/css'
import '@fontsource/prompt/thai-500.css'
import '@fontsource/prompt/latin-500.css'
import '@fontsource/prompt/thai-700.css'
import '@fontsource/prompt/latin-700.css'
import '@fontsource/sarabun/thai-400.css'
import '@fontsource/sarabun/latin-400.css'
import '@fontsource/sarabun/thai-600.css'
import '@fontsource/sarabun/latin-600.css'
import './custom.css'

type Args = {
  children: React.ReactNode
}

const serverFunction: ServerFunctionClient = async function (args) {
  'use server'
  return handleServerFunctions({
    ...args,
    config,
    importMap,
  })
}

export default function Layout({ children }: Args) {
  return (
    <RootLayout config={config} importMap={importMap} serverFunction={serverFunction}>
      {children}
    </RootLayout>
  )
}