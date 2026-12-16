import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, FormEvent } from 'react'
import type { ConnectionItem, Environment, InterfaceItem, SystemItem } from './types'

const initialSystems: SystemItem[] = [
  {
    id: 'sys-crm', name: 'CRM', description: 'מערכת ניהול לקוחות ומכירות',
    environment: 'תוכנה', ipAddress: '10.20.4.12', status: 'תקינה', x: 170, y: 110,
    interfaces: [
      { id: 'int-crm-api', name: 'CRM REST API', ipAddress: '10.20.4.12', port: 8080, protocol: 'HTTPS', direction: 'Outbound', flowStatus: 'Flowing' },
      { id: 'int-crm-events', name: 'Customer Events', ipAddress: '10.20.4.13', port: 9092, protocol: 'Kafka', direction: 'Outbound', flowStatus: 'Idle' },
    ],
  },
  {
    id: 'sys-billing', name: 'Billing', description: 'חיוב ותשלומים',
    environment: 'תוכנה', ipAddress: '10.20.8.30', status: 'תקינה', x: 520, y: 110,
    interfaces: [
      { id: 'int-billing-in', name: 'Orders Intake', ipAddress: '10.20.8.31', port: 8443, protocol: 'HTTPS', direction: 'Inbound', flowStatus: 'Flowing' },
      { id: 'int-billing-events', name: 'Payment Events', ipAddress: '10.20.8.32', port: 9092, protocol: 'Kafka', direction: 'Bidirectional', flowStatus: 'Flowing' },
    ],
  },
  {
    id: 'sys-erp', name: 'ERP', description: 'ניהול משאבים ומלאי',
    environment: 'תוכנה', ipAddress: '10.20.12.18', status: 'תקלה', x: 870, y: 110,
    interfaces: [
      { id: 'int-erp-api', name: 'ERP Service', ipAddress: '10.20.12.18', port: 443, protocol: 'HTTPS', direction: 'Inbound', flowStatus: 'Failed' },
    ],
  },
  {
    id: 'sys-warehouse', name: 'Warehouse', description: 'ניהול מחסן ותנועות מלאי',
    environment: 'תוכנה', ipAddress: '10.20.16.44', status: 'אזהרה', x: 520, y: 380,
    interfaces: [
      { id: 'int-wh-events', name: 'Inventory Stream', ipAddress: '10.20.16.44', port: 9092, protocol: 'Kafka', direction: 'Bidirectional', flowStatus: 'Idle' },
      { id: 'int-wh-api', name: 'Warehouse API', ipAddress: '10.20.16.45', port: 8081, protocol: 'HTTPS', direction: 'Inbound', flowStatus: 'Flowing' },
    ],
  },
  {
    id: 'sys-bi', name: 'Data BI', description: 'דוחות ומחקר נתונים',
    environment: 'תוכנה', ipAddress: '10.20.22.60', status: 'תקינה', x: 170, y: 380,
    interfaces: [
      { id: 'int-bi-ingest', name: 'BI Ingest', ipAddress: '10.20.22.60', port: 5000, protocol: 'gRPC', direction: 'Inbound', flowStatus: 'Flowing' },
    ],
  },
  {
    id: 'sys-identity', name: 'Identity', description: 'זהויות, הרשאות וניהול כניסה',
    environment: 'תוכנה', ipAddress: '10.20.24.10', status: 'תקינה', x: 170, y: 650,
    interfaces: [
      { id: 'int-identity-sso', name: 'SSO / OIDC', ipAddress: '10.20.24.10', port: 443, protocol: 'HTTPS', direction: 'Bidirectional', flowStatus: 'Flowing' },
      { id: 'int-identity-dir', name: 'Directory Sync', ipAddress: '10.20.24.11', port: 636, protocol: 'LDAPS', direction: 'Outbound', flowStatus: 'Flowing' },
    ],
  },
  {
    id: 'sys-email', name: 'Mail Gateway', description: 'שער דואר התראות ותקשורת',
    environment: 'תוכנה', ipAddress: '10.20.26.20', status: 'תקינה', x: 520, y: 650,
    interfaces: [
      { id: 'int-mail-api', name: 'Mail API', ipAddress: '10.20.26.20', port: 8443, protocol: 'HTTPS', direction: 'Bidirectional', flowStatus: 'Flowing' },
    ],
  },
  {
    id: 'sys-files', name: 'Document Hub', description: 'מסמכים וקבצים ארגוניים',
    environment: 'תוכנה', ipAddress: '10.20.28.40', status: 'אזהרה', x: 870, y: 650,
    interfaces: [
      { id: 'int-files-api', name: 'Files API', ipAddress: '10.20.28.40', port: 443, protocol: 'HTTPS', direction: 'Bidirectional', flowStatus: 'Idle' },
      { id: 'int-files-sftp', name: 'Secure Upload', ipAddress: '10.20.28.41', port: 22, protocol: 'SFTP', direction: 'Inbound', flowStatus: 'Flowing' },
    ],
  },
  {
    id: 'sys-monitor', name: 'Monitoring', description: 'מדדים, תקלות והתראות תשתית',
    environment: 'תוכנה', ipAddress: '10.20.30.8', status: 'תקינה', x: 1220, y: 380,
    interfaces: [
      { id: 'int-monitor-metrics', name: 'Metrics Ingest', ipAddress: '10.20.30.8', port: 4317, protocol: 'OTLP', direction: 'Inbound', flowStatus: 'Flowing' },
    ],
  },
  {
    id: 'sys-archive', name: 'Archive', description: 'ארכיון רשומות ומסמכים',
    environment: 'תוכנה', ipAddress: '10.20.32.15', status: 'תקינה', x: 1220, y: 110,
    interfaces: [
      { id: 'int-archive-api', name: 'Archive Writer', ipAddress: '10.20.32.15', port: 8088, protocol: 'HTTPS', direction: 'Inbound', flowStatus: 'Flowing' },
      { id: 'int-archive-search', name: 'Archive Search', ipAddress: '10.20.32.16', port: 9200, protocol: 'HTTPS', direction: 'Outbound', flowStatus: 'Idle' },
    ],
  },
  {
    id: 'sys-orders', name: 'Order Hub', description: 'ריכוז הזמנות ומעקב',
    environment: 'תוכנה', ipAddress: '10.20.34.5', status: 'תקינה', x: 870, y: 380,
    interfaces: [
      { id: 'int-orders-api', name: 'Order API', ipAddress: '10.20.34.5', port: 443, protocol: 'HTTPS', direction: 'Bidirectional', flowStatus: 'Flowing' },
      { id: 'int-orders-events', name: 'Order Events', ipAddress: '10.20.34.6', port: 9092, protocol: 'Kafka', direction: 'Outbound', flowStatus: 'Flowing' },
    ],
  },
  {
    id: 'sys-logistics', name: 'Logistics', description: 'משלוחים, מסלולים ועזרים',
    environment: 'תרגילית', ipAddress: '172.16.4.20', status: 'תקינה', x: 170, y: 110,
    interfaces: [
      { id: 'int-logistics-api', name: 'Logistics API', ipAddress: '172.16.4.20', port: 8080, protocol: 'HTTPS', direction: 'Outbound', flowStatus: 'Flowing' },
    ],
  },
  {
    id: 'sys-test-gateway', name: 'Test Gateway', description: 'שער בדיקות ואינטגרציות',
    environment: 'תרגילית', ipAddress: '172.16.8.30', status: 'אזהרה', x: 520, y: 110,
    interfaces: [
      { id: 'int-test-api', name: 'Test API', ipAddress: '172.16.8.30', port: 8443, protocol: 'HTTPS', direction: 'Bidirectional', flowStatus: 'Idle' },
      { id: 'int-test-mock', name: 'Mock Stream', ipAddress: '172.16.8.31', port: 9092, protocol: 'Kafka', direction: 'Outbound', flowStatus: 'Flowing' },
    ],
  },
  {
    id: 'sys-exercise-crm', name: 'Training CRM', description: 'נתוני לקוחות לתרגול תהליכי הזמנה',
    environment: 'תרגילית', ipAddress: '172.16.12.10', status: 'תקינה', x: 170, y: 380,
    interfaces: [
      { id: 'int-ex-crm-events', name: 'Demo Customers', ipAddress: '172.16.12.10', port: 9092, protocol: 'Kafka', direction: 'Outbound', flowStatus: 'Flowing' },
      { id: 'int-ex-crm-api', name: 'Training API', ipAddress: '172.16.12.11', port: 8443, protocol: 'HTTPS', direction: 'Bidirectional', flowStatus: 'Idle' },
    ],
  },
  {
    id: 'sys-exercise-orders', name: 'Order Simulator', description: 'יצירת הזמנות ובדיקת תהליכי קצה',
    environment: 'תרגילית', ipAddress: '172.16.16.20', status: 'תקינה', x: 520, y: 380,
    interfaces: [
      { id: 'int-ex-order-api', name: 'Simulator API', ipAddress: '172.16.16.20', port: 8080, protocol: 'HTTPS', direction: 'Bidirectional', flowStatus: 'Flowing' },
      { id: 'int-ex-order-events', name: 'Order Test Events', ipAddress: '172.16.16.21', port: 9092, protocol: 'Kafka', direction: 'Outbound', flowStatus: 'Flowing' },
    ],
  },
  {
    id: 'sys-exercise-bank', name: 'Mock Bank', description: 'שירות תשלומים מדומה לתרגול',
    environment: 'תרגילית', ipAddress: '172.16.20.30', status: 'אזהרה', x: 870, y: 110,
    interfaces: [
      { id: 'int-ex-bank-api', name: 'Mock Payments', ipAddress: '172.16.20.30', port: 443, protocol: 'HTTPS', direction: 'Bidirectional', flowStatus: 'Flowing' },
    ],
  },
  {
    id: 'sys-exercise-bi', name: 'Training Analytics', description: 'דוחות נתוני תרגול וסיכום ריצות',
    environment: 'תרגילית', ipAddress: '172.16.24.40', status: 'תקינה', x: 870, y: 380,
    interfaces: [
      { id: 'int-ex-bi-ingest', name: 'Scenario Results', ipAddress: '172.16.24.40', port: 5000, protocol: 'gRPC', direction: 'Inbound', flowStatus: 'Flowing' },
    ],
  },
  {
    id: 'sys-exercise-monitor', name: 'QA Monitor', description: 'מעקב אחר בדיקות והרצות תרגול',
    environment: 'תרגילית', ipAddress: '172.16.28.50', status: 'תקינה', x: 1220, y: 110,
    interfaces: [
      { id: 'int-ex-qa-metrics', name: 'Test Metrics', ipAddress: '172.16.28.50', port: 4317, protocol: 'OTLP', direction: 'Inbound', flowStatus: 'Flowing' },
    ],
  },
]

const initialConnections: ConnectionItem[] = [
  { id: 'con-1', sourceInterfaceId: 'int-crm-api', targetInterfaceId: 'int-billing-in', direction: 'Outbound', flowStatus: 'Flowing', connectivityStatus: 'Connected' },
  { id: 'con-2', sourceInterfaceId: 'int-billing-events', targetInterfaceId: 'int-erp-api', direction: 'Bidirectional', flowStatus: 'Failed', connectivityStatus: 'Disconnected' },
  { id: 'con-3', sourceInterfaceId: 'int-wh-events', targetInterfaceId: 'int-erp-api', direction: 'Outbound', flowStatus: 'Idle', connectivityStatus: 'Connected' },
  { id: 'con-4', sourceInterfaceId: 'int-crm-events', targetInterfaceId: 'int-bi-ingest', direction: 'Outbound', flowStatus: 'Flowing', connectivityStatus: 'Connected' },
  { id: 'con-5', sourceInterfaceId: 'int-billing-events', targetInterfaceId: 'int-orders-events', direction: 'Bidirectional', flowStatus: 'Flowing', reverseFlowStatus: 'Idle', connectivityStatus: 'Connected', reverseConnectivityStatus: 'Connected' },
  { id: 'con-6', sourceInterfaceId: 'int-orders-events', targetInterfaceId: 'int-wh-events', direction: 'Outbound', flowStatus: 'Flowing', connectivityStatus: 'Connected' },
  { id: 'con-7', sourceInterfaceId: 'int-orders-api', targetInterfaceId: 'int-erp-api', direction: 'Outbound', flowStatus: 'Flowing', connectivityStatus: 'Connected' },
  { id: 'con-8', sourceInterfaceId: 'int-wh-api', targetInterfaceId: 'int-files-api', direction: 'Outbound', flowStatus: 'Idle', connectivityStatus: 'Connected' },
  { id: 'con-9', sourceInterfaceId: 'int-crm-events', targetInterfaceId: 'int-monitor-metrics', direction: 'Outbound', flowStatus: 'Flowing', connectivityStatus: 'Connected' },
  { id: 'con-10', sourceInterfaceId: 'int-identity-sso', targetInterfaceId: 'int-crm-api', direction: 'Bidirectional', flowStatus: 'Flowing', connectivityStatus: 'Connected' },
  { id: 'con-11', sourceInterfaceId: 'int-identity-dir', targetInterfaceId: 'int-archive-api', direction: 'Outbound', flowStatus: 'Flowing', connectivityStatus: 'Connected' },
  { id: 'con-12', sourceInterfaceId: 'int-mail-api', targetInterfaceId: 'int-archive-api', direction: 'Outbound', flowStatus: 'Flowing', connectivityStatus: 'Connected' },
  { id: 'con-13', sourceInterfaceId: 'int-test-mock', targetInterfaceId: 'int-logistics-api', direction: 'Outbound', flowStatus: 'Flowing', connectivityStatus: 'Connected' },
  { id: 'con-14', sourceInterfaceId: 'int-test-api', targetInterfaceId: 'int-ex-order-api', direction: 'Bidirectional', flowStatus: 'Flowing', reverseFlowStatus: 'Idle', connectivityStatus: 'Connected', reverseConnectivityStatus: 'Connected' },
  { id: 'con-15', sourceInterfaceId: 'int-ex-crm-events', targetInterfaceId: 'int-ex-bi-ingest', direction: 'Outbound', flowStatus: 'Flowing', connectivityStatus: 'Connected' },
  { id: 'con-16', sourceInterfaceId: 'int-ex-order-events', targetInterfaceId: 'int-ex-bank-api', direction: 'Outbound', flowStatus: 'Failed', connectivityStatus: 'Disconnected' },
  { id: 'con-17', sourceInterfaceId: 'int-ex-qa-metrics', targetInterfaceId: 'int-test-mock', direction: 'Outbound', flowStatus: 'Flowing', connectivityStatus: 'Connected' },
]

const interfaceColors = [
  '#ef5350', '#ec407a', '#ab47bc', '#7e57c2', '#5c6bc0', '#4285f4',
  '#29b6f6', '#26a69a', '#66bb6a', '#9ccc65', '#d4a72c', '#ffa726',
  '#ff7043', '#8d6e63', '#78909c', '#607d8b',
]
const defaultAccentColor = '#315dca'
const accentColors = [defaultAccentColor, ...interfaceColors]
const relativeLuminance = (color: string) => {
  const value = Number.parseInt(color.slice(1), 16)
  if (!/^#[\da-f]{6}$/i.test(color) || Number.isNaN(value)) return 1
  const channel = (byte: number) => {
    const normalized = byte / 255
    return normalized <= .04045 ? normalized / 12.92 : ((normalized + .055) / 1.055) ** 2.4
  }
  return .2126 * channel((value >> 16) & 255) +
    .7152 * channel((value >> 8) & 255) +
    .0722 * channel(value & 255)
}
const textColorForBackground = (color: string) => relativeLuminance(color) > .179 ? '#172033' : '#fff'
const accentTextColor = (color: string) => relativeLuminance(color) > .179 ? '#172033' : color

type WorkspaceSnapshot = { systems: SystemItem[]; connections: ConnectionItem[] }
type ToastMessage = { title: string; message: string; kind: 'success' | 'warning' | 'error' }
type Language = 'he' | 'en'
type WorkspaceTab = { id: string; name: string; systemIds: string[] | null }

const englishText: Record<string, string> = {
  'תרגילית': 'Exercise', 'תוכנה': 'Software',
  'ניהול ממשקים': 'Interface Manager', 'מערכת העברת מידע': 'Data Flow Workspace',
  'חיפוש מערכת או IP': 'Search systems or IP',
  'עדכונים והתראות': 'Updates & alerts', 'הגדרות': 'Settings',
  'הגדרות סביבת העבודה': 'Workspace settings', 'התאימו את המראה וההתנהגות לצורת העבודה שלכם': 'Customize the workspace to fit your workflow',
  'מרכז עדכונים והתראות': 'Updates & notifications', 'התראות פעילות דורשות בדיקה': 'active alerts need attention',
  'סגירה': 'Close', 'כללי': 'General', 'מפת המערכות': 'System map', 'התראות': 'Notifications',
  'מראה כללי': 'Appearance', 'בחרו ערכת צבעים נוחה לעבודה.': 'Choose a theme that works for you.',
  'שפה': 'Language', 'שפת התצוגה וכיוון הממשק': 'Display language and layout direction',
  'תצוגת המפה': 'Map display', 'בחרו מתי להציג הודעות על מצב החיבורים.': 'Choose when to show connection status alerts.',
  'בהיר': 'Light', 'כהה': 'Dark', 'סביבה פעילה': 'Active environment',
  'ביטול': 'Undo', 'ביצוע חוזר': 'Redo', 'קיצורי דרך': 'Keyboard shortcuts',
  'התאימו את הצגת החיבורים והתרשים.': 'Customize the map and connections.',
  'מקרא על גבי המפה': 'Map legend', 'הסבר על כיוון החצים ומצבי העברת המידע': 'Explain arrow direction and data flow states',
  'הנפשת מידע זורם': 'Animate flowing data', 'תנועה עדינה לאורך קווים שבהם מידע עובר': 'Subtle motion along active connections',
  'רגישות גלגלת לזום': 'Mouse wheel zoom sensitivity', 'שינוי גודל המפה בכל גלילה': 'Zoom amount per scroll',
  'ניווט': 'Navigation', 'גרירת הרקע להזזה · גלגלת העכבר לשינוי גודל': 'Drag the canvas to pan · use the wheel to zoom',
  'התראות על תקלות': 'Failure alerts', 'הודעה כשחיבור מתנתק או העברת מידע נכשלת': 'Notify when a connection drops or data transfer fails',
  'התראות פעילות': 'Active alerts', 'נדרשת בדיקה': 'Needs attention', 'הכול תקין': 'All clear',
  'חיבורים עם בעיה מופיעים כאן': 'Connections with issues appear here',
  'אין כרגע חיבורים עם תקלות': 'There are no failing connections right now',
  'אין התראות חדשות': 'No new alerts', 'נעדכן כאן אם חיבור יתנתק או העברת מידע תיכשל.': 'We will notify you here if a connection drops or data transfer fails.',
  'לחצו לפרטים': 'Click for details', 'מצב החיבורים מוצג לפי הנתונים האחרונים שהתקבלו.': 'Connection status is based on the latest received data.',
  'סביבת תרגול': 'Exercise environment', 'סביבת תוכנה': 'Software environment',
  'נתוני הדגמה · בטוח להתנסות': 'Sample data · safe to experiment', 'מפת המערכות והחיבורים': 'Systems and connections map',
  'מערכת חדשה': 'New system', 'הוספת מערכת למפה': 'Add a system to the map',
  'ממשק למערכת הנבחרת': 'Interface for selected system', 'בחר תחילה מערכת': 'Select a system first',
  'הוספה': 'Add', 'ביטול הפעולה האחרונה (Ctrl+Z)': 'Undo last action (Ctrl+Z)',
  'ביצוע חוזר (Ctrl+Y)': 'Redo (Ctrl+Y)', 'פרטים': 'Details', 'הצגת פרטים': 'Show details',
  'איך לקרוא את הקווים': 'How to read the connections', 'ראש החץ מצביע אל מקבל המידע': 'The arrowhead points to the receiving system',
  'מידע עובר בכיוון החץ': 'Data is flowing in the arrow direction',
  'אין כרגע תעבורה בכיוון הזה': 'No data flowing in this direction',
  'העברה נכשלה': 'Transfer failed', 'החיבור ליעד נכשל': 'Could not connect to destination',
  'המצב לא ידוע': 'Status unknown', 'בחיבור דו־כיווני כל קו דק מייצג כיוון נפרד': 'Each thin line in a bidirectional connection is a separate direction',
  'פרטי מערכת': 'System details', 'פרטי ממשק': 'Interface details', 'פרטי חיבור': 'Connection details',
  'סביבה': 'Environment', 'כתובת IP': 'IP address', 'לא נבדק': 'Not checked',
  'ממשקים': 'Interfaces', 'הוספת ממשק': 'Add interface', 'עריכת מערכת': 'Edit system',
  'ממשק העברת מידע': 'Data transfer interface', 'כיוון': 'Direction', 'יוצא': 'Outbound',
  'נכנס': 'Inbound', 'דו־כיווני': 'Bidirectional', 'העברת מידע': 'Data flow',
  'כל כיוון מוצג בנפרד. החץ מצביע אל מקבל המידע.': 'Each direction is shown separately. The arrow points to the receiver.',
  'מקור': 'Source', 'יעד': 'Destination', 'מידע אל': 'Data to',
  'חיבור': 'Connectivity', 'מחובר': 'Connected', 'אין חיבור': 'Disconnected',
  'מידע עובר': 'Data flowing', 'אין כרגע תעבורה': 'Idle', 'עריכת חיבור': 'Edit connection', 'עריכת ממשק': 'Edit interface',
  'העברת מידע נכשלה': 'Data transfer failed',
  'פתיחת המערכת והממשקים': 'Open system and interfaces', 'הוספת ממשק חדש': 'Add interface',
  'עריכת פרטי המערכת': 'Edit system details', 'קישור למערכת אחרת': 'Connect to another system',
  'שכפול המערכת': 'Duplicate system', 'העתקת כתובת IP': 'Copy IP address', 'מחיקת המערכת': 'Delete system',
  'סגירת פרטים': 'Close details', 'סגירת התראה': 'Dismiss notification',
  'מערכת לא ידועה': 'Unknown system', 'לא הוגדרה': 'Not set', 'ללא תיאור': 'No description',
  'הוספת מערכת חדשה': 'Add new system', 'ממשק חדש': 'New interface',
  'הוספת מערכת': 'Add system', 'עדכון פרטי המערכת': 'Update system details',
  'מה המערכת עושה?': 'What does this system do?', 'סטטוס': 'Status',
  'יצירת מערכת': 'Create system', 'שמירת שינויים': 'Save changes',
  'שם המערכת': 'System name', 'תיאור': 'Description',
  'המערכת תתווסף לסביבת': 'This system will be added to', 'המערכת נוצרה': 'System created',
  'המערכת עודכנה': 'System updated', 'הממשק נוסף': 'Interface added',
  'נוסף ממשק חדש למערכת.': 'A new interface was added to the system.',
  'התראת מערכת': 'System alert', 'בצעו חיפוש או בחרו סביבה אחרת': 'Search or select another environment',
  'ללא תוצאות': 'No results', 'לא נמצאו מערכות בסביבה זו לפי החיפוש': 'No systems in this environment match your search',
  'טאב': 'Tab', 'טאב חדש': 'New tab', 'יצירת טאב': 'Create tab', 'עריכת טאב': 'Edit tab',
  'שם הטאב': 'Tab name', 'בחירת מערכות לטאב': 'Choose systems for this tab',
  'כל המערכות': 'All systems', 'בחר את כל המערכות': 'Select all systems',
  'בחר את מערכות הסביבה הנוכחית': 'Select systems in current environment',
  'מערכות נבחרות': 'Selected systems', 'אין מערכות בטאב הזה': 'No systems in this tab',
  'אין מערכות שנבחרו בטאב הזה בסביבה זו': 'This tab has no selected systems in this environment',
  'תקלות בלבד': 'Issues only', 'הצגת כל הקשרים': 'Show all connections',
  'אין תקלות במערכות המוצגות': 'No issues in the visible systems',
  'צבע הממשק': 'Interface color', 'בחירת צבע לממשק': 'Choose an interface color',
  'בחירת צבע מותאם אישית': 'Choose a custom color', 'צבע ברירת מחדל': 'Reset color',
  'צבע מסמן את הממשק; כשל נשאר אדום': 'Color identifies the interface; failures stay red',
  'צבע מערכת': 'System color', 'בחירת צבע למערכת': 'Choose a system color',
  'הצבע מסמן את המערכת וגם את הקווים הפעילים שלה': 'The color identifies the system and its active connections',
  'צבע הדגשה': 'Accent color', 'צבע אחיד לכפתורים, לבחירות ולהדגשות בממשק': 'One accent color for buttons, selections, and highlights',
  'איפוס לצבעים המקוריים': 'Reset original colors',
  'צבע הקו מזהה ממשק; תקלות נשארות אדומות': 'Line color identifies the interface; failures remain red',
  'צבע מותאם': 'Custom color',
  'תקינה': 'Healthy', 'אזהרה': 'Warning', 'תקלה': 'Failure',
  'מערכת ניהול לקוחות ומכירות': 'Customer and sales management',
  'חיוב ותשלומים': 'Billing and payments', 'ניהול משאבים ומלאי': 'Resource and inventory management',
  'ניהול מחסן ותנועות מלאי': 'Warehouse and inventory movements', 'דוחות ומחקר נתונים': 'Reports and data analytics',
  'זהויות, הרשאות וניהול כניסה': 'Identity, permissions and sign-in',
  'שער דואר התראות ותקשורת': 'Email, alerts and communication gateway',
  'מסמכים וקבצים ארגוניים': 'Organization documents and files',
  'מדדים, תקלות והתראות תשתית': 'Infrastructure metrics, failures and alerts',
  'ארכיון רשומות ומסמכים': 'Records and documents archive', 'ריכוז הזמנות ומעקב': 'Order management and tracking',
  'משלוחים, מסלולים ועזרים': 'Shipments, routes and logistics', 'שער בדיקות ואינטגרציות': 'Testing and integrations gateway',
  'נתוני לקוחות לתרגול תהליכי הזמנה': 'Sample customer data for order-flow exercises',
  'יצירת הזמנות ובדיקת תהליכי קצה': 'Create orders and test end-to-end flows',
  'שירות תשלומים מדומה לתרגול': 'Mock payment service for exercises',
  'דוחות נתוני תרגול וסיכום ריצות': 'Exercise analytics and run summaries',
  'מעקב אחר בדיקות והרצות תרגול': 'Track tests and exercise runs',
}

const icon = (name: string) => {
  const paths: Record<string, string> = {
    search: '<circle cx="11" cy="11" r="6"/><path d="m20 20-4.7-4.7"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    zoom: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M8 11h6M11 8v6"/>',
    grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',
  }
  return <svg viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: paths[name] }} />
}

function App() {
  const [environment, setEnvironment] = useState<Environment>('תוכנה')
  const [language, setLanguage] = useState<Language>(() => localStorage.getItem('workspace-language') === 'en' ? 'en' : 'he')
  const [accentColor, setAccentColor] = useState(defaultAccentColor)
  const [tabs, setTabs] = useState<WorkspaceTab[]>([
    { id: 'map', name: 'מפת המערכות', systemIds: null },
    { id: 'connections', name: 'ניהול חיבורים', systemIds: null },
  ])
  const [draggedTab, setDraggedTab] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState('map')
  const [showTabDialog, setShowTabDialog] = useState(false)
  const [editingTabId, setEditingTabId] = useState<string | null>(null)
  const [tabForm, setTabForm] = useState({ name: '', systemIds: [] as string[] })
  const [systems, setSystems] = useState<SystemItem[]>(initialSystems)
  const [connections, setConnections] = useState<ConnectionItem[]>(initialConnections)
  const [openSystem, setOpenSystem] = useState<string | null>('sys-billing')
  const [selected, setSelected] = useState<{ type: 'system' | 'interface' | 'connection'; id: string }>({ type: 'connection', id: 'con-5' })
  const [search, setSearch] = useState('')
  const [zoom, setZoom] = useState(1)
  const [dark, setDark] = useState(true)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [inspectorOpen, setInspectorOpen] = useState(true)
  const [utilityPanel, setUtilityPanel] = useState<'settings' | 'notifications' | null>(null)
  const [notificationsEnabled, setNotificationsEnabled] = useState(true)
  const [settingsSection, setSettingsSection] = useState<'general' | 'map' | 'notifications'>('general')
  const [showMapLegend, setShowMapLegend] = useState(true)
  const [failuresOnly, setFailuresOnly] = useState(false)
  const [flowAnimations, setFlowAnimations] = useState(true)
  const [zoomStep, setZoomStep] = useState(.1)
  const canvasRef = useRef<HTMLDivElement | null>(null)
  const panDrag = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null)
  const tileDrag = useRef<{ id: string; x: number; y: number; systemX: number; systemY: number } | null>(null)
  const [history, setHistory] = useState<{ past: WorkspaceSnapshot[]; future: WorkspaceSnapshot[] }>({ past: [], future: [] })
  const [contextMenu, setContextMenu] = useState<{ id: string | null; x: number; y: number } | null>(null)
  const [showAddMenu, setShowAddMenu] = useState(false)
  const [showSystemDialog, setShowSystemDialog] = useState(false)
  const [editingSystemId, setEditingSystemId] = useState<string | null>(null)
  const [systemForm, setSystemForm] = useState({ name: '', description: '', ipAddress: '' })
  const [toast, setToast] = useState<ToastMessage | null>(() =>
    initialConnections.some((connection) => connection.connectivityStatus === 'Disconnected' || connection.flowStatus === 'Failed')
      ? { title: 'התראת מערכת', message: 'זוהתה תקלה פעילה בחיבור Billing אל ERP.', kind: 'error' }
      : null
  )
  const previousConnections = useRef(connections)
  const t = (text: string) => language === 'en' ? (englishText[text] ?? text) : text

  const saveHistory = () => setHistory((state) => ({
    past: [...state.past.slice(-19), { systems, connections }],
    future: [],
  }))

  const undo = () => {
    if (history.past.length === 0) return
    const previous = history.past[history.past.length - 1]
    setSystems(previous.systems)
    setConnections(previous.connections)
    setHistory({
      past: history.past.slice(0, -1),
      future: [{ systems, connections }, ...history.future],
    })
  }

  const redo = () => {
    if (history.future.length === 0) return
    const next = history.future[0]
    setSystems(next.systems)
    setConnections(next.connections)
    setHistory({
      past: [...history.past, { systems, connections }],
      future: history.future.slice(1),
    })
  }

  const environmentForInterface = (interfaceId: string) =>
    systems.find((system) => system.interfaces.some((item) => item.id === interfaceId))?.environment

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'z') return
      if ((event.target as HTMLElement).closest('input, textarea, [contenteditable="true"]')) return
      event.preventDefault()
      if (event.shiftKey) redo()
      else undo()
    }
    const handleRedoShortcut = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'y') return
      if ((event.target as HTMLElement).closest('input, textarea, [contenteditable="true"]')) return
      event.preventDefault()
      redo()
    }
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keydown', handleRedoShortcut)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keydown', handleRedoShortcut)
    }
  }, [systems, connections, history])

  useEffect(() => {
    setInspectorOpen(true)
  }, [selected])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const handleWheel = (event: WheelEvent) => {
      event.preventDefault()
      const multiplier = event.deltaY < 0 ? 1 + zoomStep : 1 - zoomStep
      setZoom((value) => Math.max(.4, Math.min(1.8, value * multiplier)))
    }
    canvas.addEventListener('wheel', handleWheel, { passive: false })
    return () => canvas.removeEventListener('wheel', handleWheel)
  }, [zoomStep])

  useEffect(() => {
    const previousById = new Map(previousConnections.current.map((connection) => [connection.id, connection]))
    const failed = connections.find((connection) => {
      if (environmentForInterface(connection.sourceInterfaceId) !== environment) return false
      const previous = previousById.get(connection.id)
      return previous &&
        ((connection.connectivityStatus === 'Disconnected' && previous.connectivityStatus !== 'Disconnected') ||
          (connection.flowStatus === 'Failed' && previous.flowStatus !== 'Failed') ||
          (connection.direction === 'Bidirectional' && connection.reverseFlowStatus === 'Failed' && previous.reverseFlowStatus !== 'Failed') ||
          (connection.direction === 'Bidirectional' && connection.reverseConnectivityStatus === 'Disconnected' && previous.reverseConnectivityStatus !== 'Disconnected'))
    })
    if (failed && notificationsEnabled) {
      setToast({
        title: 'העברת מידע נכשלה',
        message: `זוהתה התנתקות בחיבור ${getSystemNameForInterface(failed.sourceInterfaceId)} אל ${getSystemNameForInterface(failed.targetInterfaceId)}.`,
        kind: 'error',
      })
    }
    previousConnections.current = connections
  }, [connections, environment, notificationsEnabled, systems])

  useEffect(() => {
    if (!toast) return
    const timeout = window.setTimeout(() => setToast(null), 6500)
    return () => window.clearTimeout(timeout)
  }, [toast])

  const activeWorkspaceTab = tabs.find((tab) => tab.id === activeTab) ?? tabs[0]
  const tabHasSystemsInEnvironment = activeWorkspaceTab.systemIds === null ||
    systems.some((system) => system.environment === environment && (activeWorkspaceTab.systemIds ?? []).includes(system.id))
  const tabSystems = useMemo(() => systems.filter((system) =>
    system.environment === environment &&
    (activeWorkspaceTab.systemIds === null || activeWorkspaceTab.systemIds.includes(system.id)) &&
    (!search || `${system.name} ${system.description} ${system.ipAddress}`.toLowerCase().includes(search.toLowerCase()))
  ), [systems, environment, search, activeWorkspaceTab])

  const environmentConnections = useMemo(() => connections.filter((connection) =>
    environmentForInterface(connection.sourceInterfaceId) === environment &&
    environmentForInterface(connection.targetInterfaceId) === environment
  ), [connections, environment, systems])

  const hasConnectionIssue = (connection: ConnectionItem) =>
    connection.connectivityStatus === 'Disconnected' ||
    connection.flowStatus === 'Failed' ||
    (connection.direction === 'Bidirectional' &&
      (connection.reverseConnectivityStatus === 'Disconnected' || connection.reverseFlowStatus === 'Failed'))

  const visibleConnections = useMemo(() => environmentConnections.filter((connection) =>
    tabSystems.some((system) => system.interfaces.some((item) => item.id === connection.sourceInterfaceId)) &&
    tabSystems.some((system) => system.interfaces.some((item) => item.id === connection.targetInterfaceId)) &&
    (!failuresOnly || hasConnectionIssue(connection))
  ), [environmentConnections, tabSystems, failuresOnly])

  const visibleSystems = useMemo(() => failuresOnly
    ? tabSystems.filter((system) => visibleConnections.some((connection) =>
      system.interfaces.some((item) => item.id === connection.sourceInterfaceId || item.id === connection.targetInterfaceId)
    ))
    : tabSystems, [tabSystems, visibleConnections, failuresOnly])

  const activeAlerts = useMemo(() => environmentConnections.filter(hasConnectionIssue), [environmentConnections])

  const selectedSystem = selected.type === 'system' ? systems.find((item) => item.id === selected.id) : undefined
  const selectedInterface = selected.type === 'interface'
    ? systems.flatMap((item) => item.interfaces).find((item) => item.id === selected.id)
    : undefined
  const selectedConnection = selected.type === 'connection' ? connections.find((item) => item.id === selected.id) : undefined

  const openNewTabDialog = () => {
    setEditingTabId(null)
    setTabForm({
      name: '',
      systemIds: systems.filter((system) => system.environment === environment).map((system) => system.id),
    })
    setShowTabDialog(true)
  }

  const openEditTabDialog = (tab: WorkspaceTab) => {
    setEditingTabId(tab.id)
    setTabForm({ name: tab.name, systemIds: tab.systemIds ?? systems.map((system) => system.id) })
    setShowTabDialog(true)
  }

  const activateTab = (tab: WorkspaceTab) => {
    setActiveTab(tab.id)
    const firstSystem = systems.find((system) =>
      system.environment === environment && (tab.systemIds === null || tab.systemIds.includes(system.id))
    )
    setSelected(firstSystem ? { type: 'system', id: firstSystem.id } : { type: 'connection', id: '' })
  }

  const saveTab = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const name = tabForm.name.trim()
    if (!name || tabForm.systemIds.length === 0) return
    if (editingTabId) {
      const updatedTab = { id: editingTabId, name, systemIds: tabForm.systemIds }
      setTabs((current) => current.map((tab) => tab.id === editingTabId ? updatedTab : tab))
      activateTab(updatedTab)
    } else {
      const id = `custom-${Date.now()}`
      const newTab = { id, name, systemIds: tabForm.systemIds }
      setTabs((current) => [...current, newTab])
      activateTab(newTab)
    }
    setShowTabDialog(false)
  }

  const connectionPoints = (connection: ConnectionItem) => {
    const sourceSystem = systems.find((item) => item.interfaces.some((entry) => entry.id === connection.sourceInterfaceId))
    const targetSystem = systems.find((item) => item.interfaces.some((entry) => entry.id === connection.targetInterfaceId))
    if (!sourceSystem || !targetSystem) return { source: { x: 0, y: 0 }, target: { x: 0, y: 0 } }
    const sourceCenter = sourceSystem.x + 95
    const targetCenter = targetSystem.x + 95
    const sourceOnLeft = targetCenter < sourceCenter
    return {
      source: { x: sourceSystem.x + (sourceOnLeft ? 0 : 190), y: sourceSystem.y + 38 },
      target: { x: targetSystem.x + (sourceOnLeft ? 190 : 0), y: targetSystem.y + 38 },
    }
  }

  const getSystemNameForInterface = (id: string) =>
    systems.find((item) => item.interfaces.some((entry) => entry.id === id))?.name ?? 'מערכת לא ידועה'

  const getInterfaceName = (id: string) =>
    systems.flatMap((item) => item.interfaces).find((item) => item.id === id)?.name ?? id

  const getInterfaceColor = (id: string) =>
    systems.flatMap((item) => item.interfaces).find((item) => item.id === id)?.color

  const getSystemColorForInterface = (interfaceId: string) =>
    systems.find((system) => system.interfaces.some((item) => item.id === interfaceId))?.color

  const flowLabel = (status: string) => t(({
    Flowing: 'מידע עובר',
    Failed: 'העברה נכשלה',
    Idle: 'אין כרגע תעבורה',
    Unknown: 'המצב לא ידוע',
  }[status] ?? status))

  const connectionAlertLabel = (connection: ConnectionItem) => {
    const source = getSystemNameForInterface(connection.sourceInterfaceId)
    const target = getSystemNameForInterface(connection.targetInterfaceId)
    if (language === 'en') {
      if (connection.connectivityStatus === 'Disconnected') return `No connection from ${source} to ${target}`
      if (connection.flowStatus === 'Failed') return `Data transfer failed from ${source} to ${target}`
      if (connection.reverseConnectivityStatus === 'Disconnected') return `No connection from ${target} to ${source}`
      return `Data transfer failed from ${target} to ${source}`
    }
    if (connection.connectivityStatus === 'Disconnected') return `אין חיבור מ־${source} אל ${target}`
    if (connection.flowStatus === 'Failed') return `העברת מידע נכשלה מ־${source} אל ${target}`
    if (connection.reverseConnectivityStatus === 'Disconnected') return `אין חיבור מ־${target} אל ${source}`
    return `העברת מידע נכשלה מ־${target} אל ${source}`
  }

  const connectivityLabel = (status: string) => t(({
    Connected: 'מחובר',
    Disconnected: 'אין חיבור',
    Unknown: 'לא נבדק',
  }[status] ?? status))

  const changeEnvironment = (nextEnvironment: Environment) => {
    setEnvironment(nextEnvironment)
    setUtilityPanel(null)
    const nextConnection = connections.find((connection) =>
      environmentForInterface(connection.sourceInterfaceId) === nextEnvironment &&
      environmentForInterface(connection.targetInterfaceId) === nextEnvironment
    )
    if (nextConnection) setSelected({ type: 'connection', id: nextConnection.id })
    else {
      const nextSystem = systems.find((system) => system.environment === nextEnvironment)
      if (nextSystem) setSelected({ type: 'system', id: nextSystem.id })
    }
    const failedConnection = connections.find((connection) =>
      environmentForInterface(connection.sourceInterfaceId) === nextEnvironment &&
      (connection.connectivityStatus === 'Disconnected' || connection.flowStatus === 'Failed' ||
        connection.reverseConnectivityStatus === 'Disconnected' || connection.reverseFlowStatus === 'Failed')
    )
    setToast(failedConnection
      ? {
          title: 'התראת מערכת',
          message: connectionAlertLabel(failedConnection),
          kind: 'error',
        }
      : null
    )
  }

  const startCreateSystem = () => {
    setEditingSystemId(null)
    setSystemForm({ name: '', description: '', ipAddress: '' })
    setShowAddMenu(false)
    setContextMenu(null)
    setShowSystemDialog(true)
  }

  const startEditSystem = (system: SystemItem) => {
    setEditingSystemId(system.id)
    setSystemForm({ name: system.name, description: system.description, ipAddress: system.ipAddress })
    setContextMenu(null)
    setShowSystemDialog(true)
  }

  const createSystem = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const name = systemForm.name.trim()
    if (!name) return
    saveHistory()
    if (editingSystemId) {
      setSystems((current) => current.map((system) => system.id === editingSystemId
        ? {
            ...system,
            name,
            description: systemForm.description.trim() || 'ללא תיאור',
            ipAddress: systemForm.ipAddress.trim() || 'לא הוגדרה',
          }
        : system
      ))
      setSelected({ type: 'system', id: editingSystemId })
      setShowSystemDialog(false)
      setToast({ title: 'המערכת עודכנה', message: `פרטי ${name} נשמרו.`, kind: 'success' })
      setEditingSystemId(null)
      return
    }
    const id = `sys-${Date.now()}`
    setSystems((current) => [...current, {
      id,
      name,
      description: systemForm.description.trim() || 'ללא תיאור',
      environment,
      ipAddress: systemForm.ipAddress.trim() || 'לא הוגדרה',
      status: 'Unknown',
      x: 80 + (systems.length % 5) * 260,
      y: 100 + Math.floor(systems.length / 5) * 200,
      interfaces: [],
    }])
    setSelected({ type: 'system', id })
    setShowSystemDialog(false)
    setToast({
      title: t('המערכת נוצרה'),
      message: language === 'en' ? `${name} was added to the ${t(environment)} environment.` : `${name} נוספה לסביבת ${environment}.`,
      kind: 'success',
    })
  }

  const addInterface = (systemId: string) => {
    saveHistory()
    const id = `int-${Date.now()}`
    setSystems((current) => current.map((system) =>
      system.id === systemId
        ? {
            ...system,
            interfaces: [
              ...system.interfaces,
              {
                id,
                name: 'ממשק חדש',
                ipAddress: system.ipAddress,
                port: 443,
                protocol: 'HTTPS',
                direction: 'Bidirectional' as const,
                flowStatus: 'Unknown' as const,
              },
            ],
          }
        : system
    ))
    setSelected({ type: 'interface', id })
    setToast({ title: t('הממשק נוסף'), message: t('נוסף ממשק חדש למערכת.'), kind: 'success' })
  }

  const setInterfaceColor = (interfaceId: string, color?: string) => {
    if (getInterfaceColor(interfaceId) === color) return
    saveHistory()
    setSystems((current) => current.map((system) => ({
      ...system,
      interfaces: system.interfaces.map((item) => item.id === interfaceId ? { ...item, color } : item),
    })))
  }

  const setSystemColor = (systemId: string, color?: string) => {
    const currentColor = systems.find((system) => system.id === systemId)?.color
    if (currentColor === color) return
    saveHistory()
    setSystems((current) => current.map((system) => system.id === systemId ? { ...system, color } : system))
  }

  const deleteSystem = (systemId: string) => {
    saveHistory()
    const system = systems.find((item) => item.id === systemId)
    if (!system) return
    const interfaceIds = new Set(system.interfaces.map((item) => item.id))
    setSystems((current) => current.filter((item) => item.id !== systemId))
    setConnections((current) => current.filter((item) =>
      !interfaceIds.has(item.sourceInterfaceId) && !interfaceIds.has(item.targetInterfaceId)
    ))
    setContextMenu(null)
  }

  const duplicateSystem = (systemId: string) => {
    saveHistory()
    const source = systems.find((item) => item.id === systemId)
    if (!source) return
    const id = `sys-${Date.now()}`
    setSystems((current) => [...current, {
      ...source,
      id,
      name: `${source.name} - עותק`,
      x: Math.min(source.x + 220, 1380),
      y: source.y,
      interfaces: source.interfaces.map((item, index) => ({
        ...item,
        id: `int-${Date.now()}-${index}`,
        name: `${item.name} - עותק`,
      })),
    }])
    setSelected({ type: 'system', id })
    setContextMenu(null)
  }

  const statusClass = (status: string) => status === 'Flowing' || status === 'Connected' ? 'ok' : status === 'Failed' || status === 'Disconnected' || status === 'תקלה' ? 'bad' : status === 'אזהרה' ? 'warn' : status === 'Idle' ? 'idle' : 'unknown'
  const failureMessage = (connectivity: string, flow: string) => connectivity === 'Disconnected'
    ? t('החיבור ליעד נכשל')
    : flow === 'Failed' ? t('העברת מידע נכשלה') : null

  const renderConnectionLane = (
    connection: ConnectionItem,
    from: { x: number; y: number },
    to: { x: number; y: number },
    flowStatus: ConnectionItem['flowStatus'],
    connectivityStatus: NonNullable<ConnectionItem['connectivityStatus']>,
    laneOffset: number,
    label: string,
    interfaceColor?: string,
  ) => {
    const dx = to.x - from.x
    const dy = to.y - from.y
    const length = Math.max(1, Math.hypot(dx, dy))
    const offsetX = (-dy / length) * laneOffset
    const offsetY = (dx / length) * laneOffset
    const controlX = from.x + dx * .5 + offsetX
    const controlY = from.y + dy * .5 + offsetY
    const path = `M ${from.x} ${from.y} Q ${controlX} ${controlY} ${to.x} ${to.y}`
    const stateClass = statusClass(flowStatus)
    const marker = flowStatus === 'Flowing'
      ? 'url(#arrow-ok)'
      : flowStatus === 'Failed'
        ? 'url(#arrow-bad)'
        : flowStatus === 'Idle'
          ? 'url(#arrow-idle)'
          : 'url(#arrow-unknown)'

    return (
      <g key={`${connection.id}-${label}`} className="connection-group" onClick={() => setSelected({ type: 'connection', id: connection.id })}>
        <title>{`${label}: ${flowLabel(flowStatus)} · ${connectivityLabel(connectivityStatus)}`}</title>
        <path d={path} className={`connection-hit-area ${stateClass}`} />
        <path
          d={path}
          className={`connection-shadow ${stateClass}`}
          style={flowStatus === 'Flowing' && interfaceColor ? { stroke: interfaceColor, opacity: .24 } : undefined}
        />
        <path
          d={path}
          className={`connection ${stateClass}`}
          markerEnd={marker}
          style={flowStatus === 'Flowing' && interfaceColor ? { stroke: interfaceColor } : undefined}
        />
        {flowStatus === 'Flowing' && flowAnimations && <path d={path} className="flow-stream" markerEnd="url(#arrow-ok)" />}
        {connectivityStatus === 'Disconnected' && (
          <g className="failure-marker" transform={`translate(${to.x} ${to.y})`}>
            <circle r="10" />
            <path d="M -4 -4 L 4 4 M 4 -4 L -4 4" />
          </g>
        )}
      </g>
    )
  }

  return (
    <div
      className={`app ${dark ? 'dark' : ''} ${language === 'en' ? 'english' : ''} ${environment === 'תרגילית' ? 'environment-exercise' : 'environment-software'}`}
      style={{
        '--app-accent': accentColor,
        '--app-accent-text': accentTextColor(accentColor),
        '--app-accent-foreground': textColorForBackground(accentColor),
      } as CSSProperties}
      lang={language}
      dir={language === 'he' ? 'rtl' : 'ltr'}
    >
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">{icon('grid')}</div>
          <div><strong>{t('ניהול ממשקים')}</strong><span>{t('מערכת העברת מידע')}</span></div>
        </div>
        <div className="environment-switch" aria-label="בחירת סביבה">
          {(['תרגילית', 'תוכנה'] as Environment[]).map((item) => (
            <button key={item} className={`${environment === item ? 'active' : ''} ${item === 'תרגילית' ? 'exercise-option' : 'software-option'}`} onClick={() => changeEnvironment(item)}>{t(item)}</button>
          ))}
        </div>
        <div className="top-actions">
          <label className="search">{icon('search')}<input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t('חיפוש מערכת או IP')} /></label>
          <button
            className="icon-button"
            title={t('עדכונים והתראות')}
            aria-label={t('עדכונים והתראות')}
            onClick={() => setUtilityPanel((current) => current === 'notifications' ? null : 'notifications')}
          >
            {icon('bell')}{activeAlerts.length > 0 && <span className="notification-dot" />}
          </button>
          <button className="avatar" title={language === 'he' ? 'פרופיל משתמש' : 'Profile'}>{language === 'he' ? 'ד' : 'U'}</button>
        </div>
      </header>

      {utilityPanel && (
        <div className="utility-backdrop" onMouseDown={() => setUtilityPanel(null)}>
          <section
            className={`utility-modal ${utilityPanel}`}
            dir={language === 'he' ? 'rtl' : 'ltr'}
            role="dialog"
            aria-modal="true"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <header className="utility-modal-head">
              <span className={`utility-modal-icon ${utilityPanel}`}>
                  {utilityPanel === 'settings' ? '⚙' : icon('bell')}
              </span>
              <div>
                <strong>{t(utilityPanel === 'settings' ? 'הגדרות סביבת העבודה' : 'מרכז עדכונים והתראות')}</strong>
                <small>{utilityPanel === 'settings' ? t('התאימו את המראה וההתנהגות לצורת העבודה שלכם') : `${activeAlerts.length} ${t('התראות פעילות דורשות בדיקה')}`}</small>
              </div>
              <button onClick={() => setUtilityPanel(null)} aria-label={t('סגירה')}>×</button>
            </header>
            {utilityPanel === 'settings' ? (
              <div className="settings-layout">
                <nav className="settings-nav" aria-label="קטגוריות הגדרות">
                  <button className={settingsSection === 'general' ? 'active' : ''} onClick={() => setSettingsSection('general')}>{t('כללי')}</button>
                  <button className={settingsSection === 'map' ? 'active' : ''} onClick={() => setSettingsSection('map')}>{t('מפת המערכות')}</button>
                  <button className={settingsSection === 'notifications' ? 'active' : ''} onClick={() => setSettingsSection('notifications')}>{t('התראות')}</button>
                </nav>
                <div className="settings-page">
                  {settingsSection === 'general' && (
                    <>
                      <h2>{t('מראה כללי')}</h2>
                      <p>{t('בחרו ערכת צבעים נוחה לעבודה.')}</p>
                      <div className="theme-cards">
                        <button className={!dark ? 'selected' : ''} onClick={() => setDark(false)}>
                          <span className="theme-preview light-preview">☼</span><strong>{t('בהיר')}</strong>
                        </button>
                        <button className={dark ? 'selected' : ''} onClick={() => setDark(true)}>
                          <span className="theme-preview dark-preview">☾</span><strong>{t('כהה')}</strong>
                        </button>
                      </div>
                      <section className="global-accent-settings">
                        <div className="global-accent-heading">
                          <span><strong>{t('צבע הדגשה')}</strong><small>{t('צבע אחיד לכפתורים, לבחירות ולהדגשות בממשק')}</small></span>
                          <input
                            type="color"
                            aria-label={t('צבע הדגשה')}
                            value={accentColor}
                            onChange={(event) => setAccentColor(event.target.value)}
                          />
                        </div>
                        <div className="global-accent-swatches" role="group" aria-label={t('צבע הדגשה')}>
                          {accentColors.map((color) => (
                            <button
                              type="button"
                              key={color}
                              className={accentColor === color ? 'selected' : ''}
                              style={{ backgroundColor: color }}
                              title={color}
                              aria-label={`${t('צבע הדגשה')} ${color}`}
                              aria-pressed={accentColor === color}
                              onClick={() => setAccentColor(color)}
                            />
                          ))}
                        </div>
                        <button
                          type="button"
                          className="accent-reset"
                          disabled={accentColor === defaultAccentColor}
                          onClick={() => setAccentColor(defaultAccentColor)}
                        >{t('איפוס לצבעים המקוריים')}</button>
                      </section>
                      <div className="settings-info"><b>{t('סביבה פעילה')}</b><span>{t(environment)}</span></div>
                      <label className="language-setting">
                        <span><strong>{t('שפה')}</strong><small>{t('שפת התצוגה וכיוון הממשק')}</small></span>
                        <select value={language} onChange={(event) => {
                          const nextLanguage = event.target.value as Language
                          localStorage.setItem('workspace-language', nextLanguage)
                          setLanguage(nextLanguage)
                        }} aria-label={t('שפה')}>
                          <option value="he">עברית</option>
                          <option value="en">English</option>
                        </select>
                      </label>
                      <div className="settings-info"><b>{t('קיצורי דרך')}</b><span><kbd>Ctrl</kbd> + <kbd>Z</kbd> {t('ביטול')} · <kbd>Ctrl</kbd> + <kbd>Y</kbd> {t('ביצוע חוזר')}</span></div>
                    </>
                  )}
                  {settingsSection === 'map' && (
                    <>
                      <h2>{t('תצוגת המפה')}</h2>
                      <p>{t('התאימו את הצגת החיבורים והתרשים.')}</p>
                      <label className="setting-row">
                        <span><strong>{t('מקרא על גבי המפה')}</strong><small>{t('הסבר על כיוון החצים ומצבי העברת המידע')}</small></span>
                        <input type="checkbox" checked={showMapLegend} onChange={(event) => setShowMapLegend(event.target.checked)} />
                      </label>
                      <label className="setting-row">
                        <span><strong>{t('הנפשת מידע זורם')}</strong><small>{t('תנועה עדינה לאורך קווים שבהם מידע עובר')}</small></span>
                        <input type="checkbox" checked={flowAnimations} onChange={(event) => setFlowAnimations(event.target.checked)} />
                      </label>
                      <label className="range-setting">
                        <span><strong>{t('רגישות גלגלת לזום')}</strong><small>{t('שינוי גודל המפה בכל גלילה')}</small></span>
                        <input type="range" min="5" max="20" step="1" value={Math.round(zoomStep * 100)} onChange={(event) => setZoomStep(Number(event.target.value) / 100)} />
                        <small>{Math.round(zoomStep * 100)}%</small>
                      </label>
                      <div className="settings-info"><b>{t('ניווט')}</b><span>{t('גרירת הרקע להזזה · גלגלת העכבר לשינוי גודל')}</span></div>
                    </>
                  )}
                  {settingsSection === 'notifications' && (
                    <>
                      <h2>{t('התראות')}</h2>
                      <p>{t('בחרו מתי להציג הודעות על מצב החיבורים.')}</p>
                      <label className="setting-row">
                        <span><strong>{t('התראות על תקלות')}</strong><small>{t('הודעה כשחיבור מתנתק או העברת מידע נכשלת')}</small></span>
                        <input type="checkbox" checked={notificationsEnabled} onChange={(event) => setNotificationsEnabled(event.target.checked)} />
                      </label>
                      <div className="settings-info"><b>{t('התראות פעילות')}</b><span>{activeAlerts.length}</span></div>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="notifications-page">
                <div className="notifications-summary">
                  <span className={activeAlerts.length ? 'warning' : 'ok'}>{activeAlerts.length ? '!' : '✓'}</span>
                  <div><strong>{t(activeAlerts.length ? 'נדרשת בדיקה' : 'הכול תקין')}</strong><small>{t(activeAlerts.length ? 'חיבורים עם בעיה מופיעים כאן' : 'אין כרגע חיבורים עם תקלות')}</small></div>
                </div>
                {activeAlerts.length === 0 ? (
                  <div className="no-alerts"><span>✓</span><strong>{t('אין התראות חדשות')}</strong><small>{t('נעדכן כאן אם חיבור יתנתק או העברת מידע תיכשל.')}</small></div>
                ) : activeAlerts.map((connection) => (
                  <button
                    className="alert-item"
                    key={connection.id}
                    onClick={() => {
                      setSelected({ type: 'connection', id: connection.id })
                      setUtilityPanel(null)
                    }}
                  >
                    <span className="alert-badge">!</span>
                    <span>
                      <strong dir="ltr">{getSystemNameForInterface(connection.sourceInterfaceId)} → {getSystemNameForInterface(connection.targetInterfaceId)}</strong>
                      <small>{connectionAlertLabel(connection)} · {t('לחצו לפרטים')}</small>
                    </span>
                    <b>›</b>
                  </button>
                ))}
                <small className="notification-footnote">{t('מצב החיבורים מוצג לפי הנתונים האחרונים שהתקבלו.')}</small>
              </div>
            )}
          </section>
        </div>
      )}
      <main className={inspectorOpen ? 'shell' : 'shell inspector-closed'}>
        <aside className="rail">
          <button className="rail-button active" title={t('מפת המערכות')}>{icon('grid')}</button>
          <button className="rail-button" title={t('עדכונים והתראות')} onClick={() => setUtilityPanel((current) => current === 'notifications' ? null : 'notifications')}>{icon('bell')}</button>
          <button className="rail-button" title={t('הגדרות')} aria-label={t('הגדרות')} onClick={() => setUtilityPanel((current) => current === 'settings' ? null : 'settings')}>⚙</button>
        </aside>
        <section className="workspace">
          <nav className="tabs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                draggable
                className={activeTab === tab.id ? 'tab active' : 'tab'}
                onClick={() => activateTab(tab)}
                onDoubleClick={() => { if (tab.id.startsWith('custom-')) openEditTabDialog(tab) }}
                onContextMenu={(event) => {
                  if (!tab.id.startsWith('custom-')) return
                  event.preventDefault()
                  openEditTabDialog(tab)
                }}
                onDragStart={() => setDraggedTab(tab.id)}
                onDragEnd={() => setDraggedTab(null)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault()
                  if (!draggedTab || draggedTab === tab.id) return
                  setTabs((current) => {
                    const next = current.filter((item) => item.id !== draggedTab)
                    const targetIndex = next.findIndex((item) => item.id === tab.id)
                    const dragged = current.find((item) => item.id === draggedTab)
                    if (dragged) next.splice(targetIndex, 0, dragged)
                    return next
                  })
                  setDraggedTab(null)
                }}
              >
                {t(tab.name)}
                {tab.id.startsWith('custom-') && (
                  <span
                    className="tab-edit"
                    title={t('עריכת טאב')}
                    aria-label={t('עריכת טאב')}
                    role="button"
                    tabIndex={0}
                    onClick={(event) => {
                      event.stopPropagation()
                      openEditTabDialog(tab)
                    }}
                    onKeyDown={(event) => {
                      if (event.key !== 'Enter' && event.key !== ' ') return
                      event.preventDefault()
                      event.stopPropagation()
                      openEditTabDialog(tab)
                    }}
                  >⋯</span>
                )}
                <span
                  onClick={(event) => {
                    event.stopPropagation()
                    setTabs((current) => {
                      if (current.length === 1) return current
                      return current.filter((item) => item.id !== tab.id)
                    })
                    if (activeTab === tab.id) setActiveTab(tabs.find((item) => item.id !== tab.id)?.id ?? 'map')
                  }}
                  aria-label={t('סגירה')}
                >×</span>
              </button>
            ))}
            <button
              className="add-tab"
              title={t('טאב חדש')}
              aria-label={t('טאב חדש')}
              onClick={openNewTabDialog}
            >+</button>
          </nav>

          <div className="toolbar">
            <div className="toolbar-add-menu">
              <button className="primary" onClick={() => setShowAddMenu((value) => !value)} aria-expanded={showAddMenu}>
                {icon('plus')} {t('הוספה')} <span className="menu-caret">⌄</span>
              </button>
              {showAddMenu && (
                <div className="add-menu">
                  <button onClick={startCreateSystem}><b>▦</b><span><strong>{t('מערכת חדשה')}</strong><small>{t('הוספת מערכת למפה')}</small></span></button>
                  <button disabled={!selectedSystem} onClick={() => {
                    if (selectedSystem) addInterface(selectedSystem.id)
                    setShowAddMenu(false)
                  }}>
                    <b>↔</b><span><strong>{t('ממשק למערכת הנבחרת')}</strong><small>{selectedSystem?.name ?? t('בחר תחילה מערכת')}</small></span>
                  </button>
                </div>
              )}
            </div>
            <button
              className={`issues-filter ${failuresOnly ? 'active' : ''}`}
              aria-pressed={failuresOnly}
              onClick={() => setFailuresOnly((value) => !value)}
              title={t(failuresOnly ? 'הצגת כל הקשרים' : 'תקלות בלבד')}
            >
              <span aria-hidden="true">!</span>
              {t(failuresOnly ? 'הצגת כל הקשרים' : 'תקלות בלבד')}
              <b>{visibleConnections.filter(hasConnectionIssue).length}</b>
            </button>
            <div className="history-controls" aria-label="היסטוריית פעולות">
              <button onClick={undo} disabled={history.past.length === 0} title="ביטול הפעולה האחרונה (Ctrl+Z)" aria-label="ביטול פעולה">↶</button>
              <button onClick={redo} disabled={history.future.length === 0} title="ביצוע חוזר (Ctrl+Y)" aria-label="ביצוע חוזר">↷</button>
            </div>
            {!inspectorOpen && <button title="הצגת פרטים" onClick={() => setInspectorOpen(true)}>פרטים</button>}
          </div>

          <div
            className="canvas"
            ref={canvasRef}
            title="גרירת הרקע להזזה · גלגלת העכבר להגדלה ולהקטנה"
            onContextMenu={(event) => {
              event.preventDefault()
              if (!(event.target as HTMLElement).closest('.system-tile')) {
                setContextMenu({ id: null, x: event.clientX, y: event.clientY })
                setShowAddMenu(false)
              }
            }}
            onClick={() => { setContextMenu(null); setShowAddMenu(false); setUtilityPanel(null) }}
            onPointerDown={(event) => {
              if ((event.target as HTMLElement).closest('.system-tile, .connection-group, .map-legend, .context-menu')) return
              panDrag.current = { x: event.clientX, y: event.clientY, panX: pan.x, panY: pan.y }
              event.currentTarget.setPointerCapture(event.pointerId)
            }}
            onPointerMove={(event) => {
              if (tileDrag.current) {
                const drag = tileDrag.current
                setSystems((current) => current.map((system) =>
                  system.id === drag.id
                    ? {
                        ...system,
                        x: Math.max(20, Math.min(1380, drag.systemX + (event.clientX - drag.x) / zoom)),
                        y: Math.max(20, Math.min(690, drag.systemY + (event.clientY - drag.y) / zoom)),
                      }
                    : system
                ))
                return
              }
              if (panDrag.current) {
                const drag = panDrag.current
                setPan({
                  x: drag.panX + event.clientX - drag.x,
                  y: drag.panY + event.clientY - drag.y,
                })
              }
            }}
            onPointerUp={(event) => {
              tileDrag.current = null
              panDrag.current = null
              if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
            }}
            onPointerCancel={() => {
              tileDrag.current = null
              panDrag.current = null
            }}
          >
            <div className={`canvas-environment ${environment === 'תרגילית' ? 'exercise' : 'software'}`}>
              <span>{environment === 'תרגילית' ? '◈' : '●'}</span>
              <div>
                <strong>{t(environment === 'תרגילית' ? 'סביבת תרגול' : 'סביבת תוכנה')}</strong>
                <small>{t(environment === 'תרגילית' ? 'נתוני הדגמה · בטוח להתנסות' : 'מפת המערכות והחיבורים')}</small>
              </div>
            </div>
            <div className="canvas-grid" style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}>
              <svg className="connections" viewBox="0 0 1460 780" preserveAspectRatio="none">
                <defs>
                  <marker id="arrow-ok" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto" markerUnits="strokeWidth">
                    <path d="M 0 0 L 7 3.5 L 0 7 z" className="arrow-ok" />
                  </marker>
                  <marker id="arrow-bad" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto" markerUnits="strokeWidth">
                    <path d="M 0 0 L 7 3.5 L 0 7 z" className="arrow-bad" />
                  </marker>
                  <marker id="arrow-idle" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto" markerUnits="strokeWidth">
                    <path d="M 0 0 L 7 3.5 L 0 7 z" className="arrow-idle" />
                  </marker>
                  <marker id="arrow-unknown" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto" markerUnits="strokeWidth">
                    <path d="M 0 0 L 7 3.5 L 0 7 z" className="arrow-unknown" />
                  </marker>
                </defs>
                {visibleConnections.map((connection) => {
                  const { source, target } = connectionPoints(connection)
                  const bidirectional = connection.direction === 'Bidirectional'
                  const sourceName = getSystemNameForInterface(connection.sourceInterfaceId)
                  const targetName = getSystemNameForInterface(connection.targetInterfaceId)
                  return (
                    <g key={connection.id}>
                      {renderConnectionLane(
                        connection, source, target, connection.flowStatus, connection.connectivityStatus,
                        bidirectional ? -9 : 0,
                        language === 'en' ? `${sourceName} → ${targetName}` : `מ־${sourceName} אל ${targetName}`,
                        getInterfaceColor(connection.sourceInterfaceId) ?? getSystemColorForInterface(connection.sourceInterfaceId),
                      )}
                      {bidirectional && renderConnectionLane(
                        connection, target, source,
                        connection.reverseFlowStatus ?? 'Unknown',
                        connection.reverseConnectivityStatus ?? 'Unknown',
                        -9,
                        language === 'en' ? `${targetName} → ${sourceName}` : `מ־${targetName} אל ${sourceName}`,
                        getInterfaceColor(connection.targetInterfaceId) ?? getSystemColorForInterface(connection.targetInterfaceId),
                      )}
                    </g>
                  )
                })}
              </svg>
              {visibleSystems.map((system) => (
                <article
                  key={system.id}
                  className={`system-tile ${openSystem === system.id ? 'open' : ''} ${selectedSystem?.id === system.id ? 'selected' : ''}`}
                  style={{
                    left: system.x,
                    top: system.y,
                    borderInlineStart: system.color ? `4px solid ${system.color}` : undefined,
                  }}
                  onContextMenu={(event) => {
                    event.preventDefault()
                    event.stopPropagation()
                    setContextMenu({ id: system.id, x: event.clientX, y: event.clientY })
                  }}
                  onPointerDown={(event) => {
                    if ((event.target as HTMLElement).closest('button')) return
                    saveHistory()
                    tileDrag.current = {
                      id: system.id,
                      x: event.clientX,
                      y: event.clientY,
                      systemX: system.x,
                      systemY: system.y,
                    }
                    event.currentTarget.setPointerCapture(event.pointerId)
                    setSelected({ type: 'system', id: system.id })
                  }}
                  onPointerUp={() => { tileDrag.current = null }}
                  onClick={() => { setOpenSystem(openSystem === system.id ? null : system.id); setSelected({ type: 'system', id: system.id }) }}
                >
                  <div className="tile-main">
                    <div
                      className="system-symbol"
                      style={system.color ? {
                        backgroundColor: system.color,
                        color: textColorForBackground(system.color),
                      } : undefined}
                    >{system.name.slice(0, 2).toUpperCase()}</div>
                    <div className="tile-copy">
                      <div className="tile-title">                      <strong>{system.name}</strong><span className={`status-dot ${statusClass(system.status)}`} /></div>
                      <span className="tile-description">{t(system.description)}</span>
                      <small>{system.interfaces.length} {t('ממשקים')}</small>
                    </div>
                  </div>
                  {openSystem === system.id && (
                    <div className="interface-list">
                      {system.interfaces.map((interfaceItem: InterfaceItem) => (
                        <button
                          key={interfaceItem.id}
                          className="interface-card"
                          style={(interfaceItem.color ?? system.color)
                            ? { borderInlineStart: `3px solid ${interfaceItem.color ?? system.color}` }
                            : undefined}
                          onClick={(event) => { event.stopPropagation(); setSelected({ type: 'interface', id: interfaceItem.id }) }}
                        >
                          <span className={`interface-status ${statusClass(interfaceItem.flowStatus)}`} />
                          <span><strong>{interfaceItem.name}</strong><small>{interfaceItem.protocol} · {interfaceItem.ipAddress}:{interfaceItem.port}</small></span>
                        </button>
                      ))}
                    </div>
                  )}
                </article>
              ))}
              {visibleSystems.length === 0 && (
                <div className="empty-state">
                  <strong>{t('ללא תוצאות')}</strong>
                  <span>{!tabHasSystemsInEnvironment
                    ? t('אין מערכות שנבחרו בטאב הזה בסביבה זו')
                    : failuresOnly ? t('אין תקלות במערכות המוצגות')
                    : t('לא נמצאו מערכות בסביבה זו לפי החיפוש')}</span>
                </div>
              )}
            </div>
            {showMapLegend && <div className="map-legend" dir={language === 'he' ? 'rtl' : 'ltr'}>
              <strong>{t('איך לקרוא את הקווים')}</strong>
              <span><i className="legend-arrow">▶</i> {t('ראש החץ מצביע אל מקבל המידע')}</span>
              <span><i className="legend-line flowing" /> {t('מידע עובר בכיוון החץ')}</span>
              <span><i className="legend-line custom-color" /> {t('צבע הקו מזהה ממשק; תקלות נשארות אדומות')}</span>
              <span><i className="legend-line idle" /> {t('אין כרגע תעבורה בכיוון הזה')}</span>
              <span><i className="legend-line failed" /> {t('העברה נכשלה')}</span>
              <span><i className="legend-failure">×</i> {t('החיבור ליעד נכשל')}</span>
              <span><i className="legend-line unknown" /> {t('המצב לא ידוע')}</span>
              <small>{t('בחיבור דו־כיווני כל קו דק מייצג כיוון נפרד')}</small>
            </div>}
            {contextMenu && (() => {
              const system = contextMenu.id ? systems.find((item) => item.id === contextMenu.id) : undefined
              const menuPosition = {
                left: Math.min(contextMenu.x, window.innerWidth - 245),
                top: Math.min(contextMenu.y, window.innerHeight - (system ? 340 : 120)),
              }
              if (!system) {
                return (
                  <div
                    className="context-menu compact"
                    style={menuPosition}
                    onPointerDown={(event) => event.stopPropagation()}
                    onClick={(event) => event.stopPropagation()}
                  >
                    <button onClick={startCreateSystem}><b>＋</b><span>{t('הוספת מערכת חדשה')}</span></button>
                    <button onClick={() => setContextMenu(null)}><b>×</b><span>{t('סגירה')}</span></button>
                  </div>
                )
              }
              return (
                <div
                  className="context-menu"
                  style={menuPosition}
                  onPointerDown={(event) => event.stopPropagation()}
                  onClick={(event) => event.stopPropagation()}
                >
                  <div className="context-title">
                    <span className="context-symbol">
                      {system.name.slice(0, 2).toUpperCase()}
                    </span>
                    <span><strong>{system.name}</strong><small>{system.interfaces.length} {t('ממשקים')}</small></span>
                  </div>
                  <button onClick={() => { setOpenSystem(system.id); setSelected({ type: 'system', id: system.id }); setContextMenu(null) }}>
                    <b>⌄</b><span>{t('פתיחת המערכת והממשקים')}</span>
                  </button>
                  <button onClick={() => { addInterface(system.id); setContextMenu(null) }}>
                    <b>＋</b><span>{t('הוספת ממשק חדש')}</span>
                  </button>
                  <button onClick={() => startEditSystem(system)}>
                    <b>✎</b><span>{t('עריכת פרטי המערכת')}</span>
                  </button>
                  <button onClick={() => { setActiveTab('connections'); setSelected({ type: 'system', id: system.id }); setContextMenu(null) }}>
                    <b>↗</b><span>{t('קישור למערכת אחרת')}</span>
                  </button>
                  <button onClick={() => { duplicateSystem(system.id) }}>
                    <b>⧉</b><span>{t('שכפול המערכת')}</span>
                  </button>
                  <button onClick={() => { void navigator.clipboard.writeText(system.ipAddress); setContextMenu(null) }}>
                    <b>⧉</b><span>{t('העתקת כתובת IP')}</span>
                  </button>
                  <hr />
                  <button className="danger" onClick={() => deleteSystem(system.id)}>
                    <b>×</b><span>{t('מחיקת המערכת')}</span>
                  </button>
                </div>
              )
            })()}
          </div>
        </section>

        {inspectorOpen && <aside className="inspector">
          <div className="inspector-head">
            <span>{t(selected.type === 'system' ? 'פרטי מערכת' : selected.type === 'interface' ? 'פרטי ממשק' : 'פרטי חיבור')}</span>
            <button onClick={() => setInspectorOpen(false)} aria-label={t('סגירת פרטים')}>×</button>
          </div>
          {selectedSystem && (
            <div className="inspector-content">
              <div className="large-icon">{selectedSystem.name.slice(0, 2).toUpperCase()}</div>
              <h2>{selectedSystem.name}</h2>
              <p>{t(selectedSystem.description)}</p>
              <div className="detail-row"><span>{t('סביבה')}</span><strong>{t(selectedSystem.environment)}</strong></div>
              <div className="detail-row"><span>{t('כתובת IP')}</span><strong dir="ltr">{selectedSystem.ipAddress}</strong></div>
              <div className="detail-row"><span>{t('סטטוס')}</span><strong className={statusClass(selectedSystem.status)}>{t(selectedSystem.status === 'Unknown' ? 'לא נבדק' : selectedSystem.status)}</strong></div>
              <section className="interface-color-settings system-color-settings">
                <div className="interface-color-heading">
                  <strong>{t('צבע מערכת')}</strong>
                  <span className="color-preview" style={{ backgroundColor: selectedSystem.color ?? '#8995a8' }} />
                </div>
                <p>{t('הצבע מסמן את המערכת וגם את הקווים הפעילים שלה')}</p>
                <div className="interface-color-swatches" role="group" aria-label={t('צבע מערכת')}>
                  {interfaceColors.map((color) => (
                    <button
                      type="button"
                      key={color}
                      className={selectedSystem.color === color ? 'color-swatch selected' : 'color-swatch'}
                      style={{ backgroundColor: color }}
                      title={color}
                      aria-label={`${t('צבע מערכת')} ${color}`}
                      aria-pressed={selectedSystem.color === color}
                      onClick={() => setSystemColor(selectedSystem.id, color)}
                    />
                  ))}
                </div>
                <label className="custom-color-control">
                  <span>{t('בחירת צבע למערכת')}</span>
                  <input
                    type="color"
                    aria-label={t('בחירת צבע למערכת')}
                    value={selectedSystem.color ?? '#5c6bc0'}
                    onChange={(event) => setSystemColor(selectedSystem.id, event.target.value)}
                  />
                </label>
                <button
                  type="button"
                  className="color-reset"
                  disabled={!selectedSystem.color}
                  onClick={() => setSystemColor(selectedSystem.id, undefined)}
                >{t('צבע ברירת מחדל')}</button>
              </section>
              <h3>{t('ממשקים')} ({selectedSystem.interfaces.length})</h3>
              {selectedSystem.interfaces.map((item) => (
                <button className="inspector-interface" key={item.id} onClick={() => setSelected({ type: 'interface', id: item.id })}>
                  <span className={`status-dot ${statusClass(item.flowStatus)}`} />
                  <span><strong>{item.name}</strong><small>{item.protocol} · {item.port}</small></span>
                  <b>›</b>
                </button>
              ))}
              <button className="full-button secondary" onClick={() => addInterface(selectedSystem.id)}>+ {t('הוספת ממשק')}</button>
              <button className="full-button" onClick={() => startEditSystem(selectedSystem)}>{t('עריכת מערכת')}</button>
            </div>
          )}
          {selectedInterface && (
            <div className="inspector-content">
              <div className="large-icon interface">↔</div>
              <h2>{selectedInterface.name}</h2>
              <p>{t('ממשק העברת מידע')}</p>
              <div className="detail-row"><span>IP</span><strong dir="ltr">{selectedInterface.ipAddress}</strong></div>
              <div className="detail-row"><span>Port</span><strong>{selectedInterface.port}</strong></div>
              <div className="detail-row"><span>Protocol</span><strong>{selectedInterface.protocol}</strong></div>
              <div className="detail-row"><span>{t('כיוון')}</span><strong>{t(selectedInterface.direction === 'Outbound' ? 'יוצא' : selectedInterface.direction === 'Inbound' ? 'נכנס' : 'דו־כיווני')}</strong></div>
              <div className="detail-row"><span>{t('העברת מידע')}</span><strong className={statusClass(selectedInterface.flowStatus)}>{flowLabel(selectedInterface.flowStatus)}</strong></div>
              <section className="interface-color-settings">
                <div className="interface-color-heading">
                  <strong>{t('צבע הממשק')}</strong>
                  <span className="color-preview" style={{ backgroundColor: selectedInterface.color ?? '#8995a8' }} />
                </div>
                <p>{t('צבע מסמן את הממשק; כשל נשאר אדום')}</p>
                <div className="interface-color-swatches" role="group" aria-label={t('צבע הממשק')}>
                  {interfaceColors.map((color) => (
                    <button
                      type="button"
                      key={color}
                      className={selectedInterface.color === color ? 'color-swatch selected' : 'color-swatch'}
                      style={{ backgroundColor: color }}
                      title={color}
                      aria-label={`${t('צבע מותאם')} ${color}`}
                      aria-pressed={selectedInterface.color === color}
                      onClick={() => setInterfaceColor(selectedInterface.id, color)}
                    />
                  ))}
                </div>
                <label className="custom-color-control">
                  <span>{t('בחירת צבע מותאם אישית')}</span>
                  <input
                    type="color"
                    aria-label={t('בחירת צבע מותאם אישית')}
                    value={selectedInterface.color ?? '#5c6bc0'}
                    onChange={(event) => setInterfaceColor(selectedInterface.id, event.target.value)}
                  />
                </label>
                <button
                  type="button"
                  className="color-reset"
                  disabled={!selectedInterface.color}
                  onClick={() => setInterfaceColor(selectedInterface.id, undefined)}
                >{t('צבע ברירת מחדל')}</button>
              </section>
            </div>
          )}
          {selectedConnection && (
            <div className="inspector-content">
              <div className="large-icon connection-icon">↗</div>
              <h2>{t('פרטי חיבור')}</h2>
              <p>{t('כל כיוון מוצג בנפרד. החץ מצביע אל מקבל המידע.')}</p>
              <div className="direction-card">
                <span className="direction-endpoint"><small>{t('מקור')}</small><strong>{getSystemNameForInterface(selectedConnection.sourceInterfaceId)} · {getInterfaceName(selectedConnection.sourceInterfaceId)}</strong></span>
                <span className="direction-arrow" dir="ltr">→ {t('מידע אל')}</span>
                <span className="direction-endpoint"><small>{t('יעד')}</small><strong>{getSystemNameForInterface(selectedConnection.targetInterfaceId)} · {getInterfaceName(selectedConnection.targetInterfaceId)}</strong></span>
                {failureMessage(selectedConnection.connectivityStatus, selectedConnection.flowStatus) && (
                  <div className="connection-failure-callout" role="status">! {failureMessage(selectedConnection.connectivityStatus, selectedConnection.flowStatus)}</div>
                )}
                <div className="detail-row"><span>{t('חיבור')}</span><strong className={statusClass(selectedConnection.connectivityStatus)}>{connectivityLabel(selectedConnection.connectivityStatus)}</strong></div>
                <div className="detail-row"><span>{t('העברת מידע')}</span><strong className={statusClass(selectedConnection.flowStatus)}>{flowLabel(selectedConnection.flowStatus)}</strong></div>
              </div>
              {selectedConnection.direction === 'Bidirectional' && (
                <div className="direction-card reverse">
                  <span className="direction-endpoint"><small>{t('מקור')}</small><strong>{getSystemNameForInterface(selectedConnection.targetInterfaceId)} · {getInterfaceName(selectedConnection.targetInterfaceId)}</strong></span>
                  <span className="direction-arrow" dir="ltr">→ {t('מידע אל')}</span>
                  <span className="direction-endpoint"><small>{t('יעד')}</small><strong>{getSystemNameForInterface(selectedConnection.sourceInterfaceId)} · {getInterfaceName(selectedConnection.sourceInterfaceId)}</strong></span>
                  {failureMessage(
                    selectedConnection.reverseConnectivityStatus ?? 'Unknown',
                    selectedConnection.reverseFlowStatus ?? 'Unknown',
                  ) && (
                    <div className="connection-failure-callout" role="status">
                      ! {failureMessage(
                        selectedConnection.reverseConnectivityStatus ?? 'Unknown',
                        selectedConnection.reverseFlowStatus ?? 'Unknown',
                      )}
                    </div>
                  )}
                  <div className="detail-row">
                    <span>{t('חיבור')}</span>
                    <strong className={statusClass(selectedConnection.reverseConnectivityStatus ?? 'Unknown')}>
                      {connectivityLabel(selectedConnection.reverseConnectivityStatus ?? 'Unknown')}
                    </strong>
                  </div>
                  <div className="detail-row">
                    <span>{t('העברת מידע')}</span>
                    <strong className={statusClass(selectedConnection.reverseFlowStatus ?? 'Unknown')}>
                      {flowLabel(selectedConnection.reverseFlowStatus ?? 'Unknown')}
                    </strong>
                  </div>
                </div>
              )}
              <button className="full-button">{t('עריכת חיבור')}</button>
            </div>
          )}
        </aside>}
      </main>
      {toast && (
        <div className={`toast ${toast.kind}`} role={toast.kind === 'success' ? 'status' : 'alert'}>
          <div className="toast-icon">{toast.kind === 'success' ? '✓' : '!'}</div>
          <div><strong>{t(toast.title)}</strong><span>{t(toast.message)}</span></div>
          <button onClick={() => setToast(null)} aria-label={t('סגירת התראה')}>×</button>
        </div>
      )}
      {showSystemDialog && (
        <div className="dialog-backdrop" onMouseDown={() => setShowSystemDialog(false)}>
          <form
            className="system-dialog"
            dir={language === 'he' ? 'rtl' : 'ltr'}
            onSubmit={createSystem}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="dialog-heading">
              <span className="dialog-icon">＋</span>
              <div><h2>{t(editingSystemId ? 'עריכת מערכת' : 'הוספת מערכת')}</h2><p>{editingSystemId ? t('עדכון פרטי המערכת') : `${t('המערכת תתווסף לסביבת')} ${t(environment)}`}</p></div>
              <button type="button" className="dialog-close" onClick={() => setShowSystemDialog(false)} aria-label={t('סגירה')}>×</button>
            </div>
            <label>{t('שם המערכת')}<input autoFocus required value={systemForm.name} onChange={(event) => setSystemForm({ ...systemForm, name: event.target.value })} placeholder="Customer Portal" /></label>
            <label>{t('תיאור')}<input value={systemForm.description} onChange={(event) => setSystemForm({ ...systemForm, description: event.target.value })} placeholder={t('מה המערכת עושה?')} /></label>
            <label>{t('כתובת IP')}<input dir="ltr" value={systemForm.ipAddress} onChange={(event) => setSystemForm({ ...systemForm, ipAddress: event.target.value })} placeholder="10.20.0.1" /></label>
            <div className="dialog-actions">
              <button type="button" onClick={() => setShowSystemDialog(false)}>{t('ביטול')}</button>
              <button type="submit" className="primary">{t(editingSystemId ? 'שמירת שינויים' : 'יצירת מערכת')}</button>
            </div>
          </form>
        </div>
      )}
      {showTabDialog && (
        <div className="dialog-backdrop" onMouseDown={() => setShowTabDialog(false)}>
          <form
            className="system-dialog tab-dialog"
            dir={language === 'he' ? 'rtl' : 'ltr'}
            onSubmit={saveTab}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="dialog-heading">
              <span className="dialog-icon">▦</span>
              <div>
                <h2>{t(editingTabId ? 'עריכת טאב' : 'יצירת טאב')}</h2>
                <p>{t('בחירת מערכות לטאב')}</p>
              </div>
              <button type="button" className="dialog-close" onClick={() => setShowTabDialog(false)} aria-label={t('סגירה')}>×</button>
            </div>
            <label>
              {t('שם הטאב')}
              <input autoFocus required maxLength={32} value={tabForm.name} onChange={(event) => setTabForm((current) => ({ ...current, name: event.target.value }))} placeholder={t('טאב חדש')} />
            </label>
            <div className="tab-system-heading">
              <strong>{t('כל המערכות')}</strong>
              <span>{t('מערכות נבחרות')}: {tabForm.systemIds.length}</span>
            </div>
            <div className="tab-system-actions">
              <button type="button" onClick={() => setTabForm((current) => ({ ...current, systemIds: systems.map((system) => system.id) }))}>{t('בחר את כל המערכות')}</button>
              <button type="button" onClick={() => setTabForm((current) => ({ ...current, systemIds: systems.filter((system) => system.environment === environment).map((system) => system.id) }))}>{t('בחר את מערכות הסביבה הנוכחית')}</button>
            </div>
            <div className="tab-system-list">
              {(['תוכנה', 'תרגילית'] as Environment[]).map((group) => (
                <section key={group}>
                  <h3>{t(group)}</h3>
                  {systems.filter((system) => system.environment === group).map((system) => (
                    <label className="tab-system-option" key={system.id}>
                      <input
                        type="checkbox"
                        checked={tabForm.systemIds.includes(system.id)}
                        onChange={(event) => setTabForm((current) => ({
                          ...current,
                          systemIds: event.target.checked
                            ? [...current.systemIds, system.id]
                            : current.systemIds.filter((id) => id !== system.id),
                        }))}
                      />
                      <span className={`status-dot ${statusClass(system.status)}`} />
                      <span><strong>{system.name}</strong><small>{t(system.description)}</small></span>
                    </label>
                  ))}
                </section>
              ))}
            </div>
            <div className="dialog-actions">
              <button type="button" onClick={() => setShowTabDialog(false)}>{t('ביטול')}</button>
              <button type="submit" className="primary" disabled={!tabForm.name.trim() || tabForm.systemIds.length === 0}>
                {t(editingTabId ? 'שמירת שינויים' : 'יצירת טאב')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

export default App
