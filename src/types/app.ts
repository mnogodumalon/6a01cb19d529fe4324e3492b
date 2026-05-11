// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
export type GeoLocation = { lat: number; long: number; info?: string };

export interface MinionRegistrierung {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    vorname?: string;
    nachname?: string;
    email?: string;
    lieblingsminion?: LookupValue;
    minion_augen?: LookupValue;
    minion_eigenschaften?: LookupValue[];
    lieblingsessen?: LookupValue;
    nachricht?: string;
    zustimmung?: boolean;
  };
}

export const APP_IDS = {
  MINION_REGISTRIERUNG: '6a01cb0c3fc09014265d6e83',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {
  'minion_registrierung': {
    lieblingsminion: [{ key: "kevin", label: "Kevin" }, { key: "stuart", label: "Stuart" }, { key: "bob", label: "Bob" }, { key: "dave", label: "Dave" }, { key: "jerry", label: "Jerry" }, { key: "phil", label: "Phil" }],
    minion_augen: [{ key: "ein_auge", label: "Ein Auge (Einäugig)" }, { key: "zwei_augen", label: "Zwei Augen (Zweiäugig)" }],
    minion_eigenschaften: [{ key: "lustig", label: "Lustig" }, { key: "tollpatschig", label: "Tollpatschig" }, { key: "mutig", label: "Mutig" }, { key: "neugierig", label: "Neugierig" }, { key: "hilfsbereit", label: "Hilfsbereit" }, { key: "gefraessig", label: "Gefräßig" }],
    lieblingsessen: [{ key: "banane", label: "Banane" }, { key: "apfel", label: "Apfel" }, { key: "pizza", label: "Pizza" }, { key: "eis", label: "Eis" }, { key: "kekse", label: "Kekse" }],
  },
};

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'minion_registrierung': {
    'vorname': 'string/text',
    'nachname': 'string/text',
    'email': 'string/email',
    'lieblingsminion': 'lookup/radio',
    'minion_augen': 'lookup/radio',
    'minion_eigenschaften': 'multiplelookup/checkbox',
    'lieblingsessen': 'lookup/select',
    'nachricht': 'string/textarea',
    'zustimmung': 'bool',
  },
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | LookupValue | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | LookupValue[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateMinionRegistrierung = StripLookup<MinionRegistrierung['fields']>;