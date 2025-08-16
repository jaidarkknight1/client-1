export type Property = {
  id: string;
  lot: string;
  frontage: string;
  size: number | null;
  address: string;
  price: number | null;
  priceText: string;
  regoDue: string;
  tags: string[];
  features?: string[];
};

const rawData = `
1	15(CNR)	257.2	19 Twenty Eight Ave Austral	$600,000 (Hot Buy)	Registered
2	9	257.2	19 Twenty Eight Ave Austral	$580,000 (Hot Buy)	Registered
1416	15	516	75 Dallas Drive Gilead	$690,000	Registered
1346	CNR	582	46 Glen Lorne Cicuit Gilead	$730,000	Registered
34/71	9.4	310	29 Kelly street	$665,000	Registered
68	9	350	29 Kelly street	$700,000	Registered
1309	15	450	15 Ellison Street, Gilead	$640,000	Registered
79	9.33	350	29 Kelly street	$710,000	Registered
12	12(CNR)	287.1	TBA Buckeye Ave	$620,000	Registered
173/172	9	300	45 Gurner Ave	$650,000	Registered
97	12.5	375	285 Thirteenth Ave	$760,000	Registered
316	10.5	315	52 Thornbill street	$685,000	Registered
445	9.8	302	340 Twelfth Ave	$665,000	June 2026
317	11.7(CNR)	309	105 Twelfth Ave	$600,000(Substation)	Registered
240	12.35(CNR)	309	105 Twelfth Ave	$640,000	Registered
1	12.72(CNR)	392	285 Sixth ave	$780,000	Registered
13	12.23(CNR)	354	285 Sixth ave	$750,000	Registered
12	10.79	310	14 Arapawa Street	$710,000	Registered
35	10	300	15 Arapawa Street	$710,000	Registered
76	10.35	300	49 Jonica Road	$710,000	Registered
86	10.36	305	69 Jonica Road	$710,000	Registered
28	12.5	416	60 Jonica Road	$800,000	Registered
81	13.75(CNR)	375	59 Jonica Road	$765,000	Registered
15	Duplex lot	450	24 Haybale Street	$945,000	Registered
42	Duplex lot	500	24 Haybale Street	$1,040,000	Registered
36	9.3	310.4	29 Kelly Street	$695,000	Registered
62/63/64	9	351	29 Kelly Street	$729,000	Registered
46/50/51/53	9	360	29 Kelly Street	$745,000	Registered
48/53/55/56	9	360	29 Kelly Street	$745,000	Registered
57/58/59/60	9	366.2	29 Kelly Street	$753,000	Registered
78	13.8(CNR)	500.9	29 Kelly Street	$995,000	Registered
61	12.51	490.8	29 Kelly Street	$985,000	Registered
18/19	10	312	15 Tenth Ave	$702,000	Dec 2025
14/12	10	312	15 Tenth Ave	$686,000	Dec 2025
226	10	322	185 Eleventh Ave	$685,000	June 2026
227	10	322	185 Eleventh Ave	$705,000	June 2026
233	12.29(CNR)	349	185 Eleventh Ave	$735,000	June 2026
234	10	322	185 Eleventh Ave	$705,000	June 2026
268	12.24(CNR)	349	185 Eleventh Ave	$735,000	June 2026
412	9	300	340 Twelfth Ave	$665,000	June 2026
415	9	300	340 Twelfth Ave	$665,000	June 2026
424	10.9(CNR)	318	340 Twelfth Ave	$685,000(Substation)	June 2026
425	10	300	340 Twelfth Ave	$675,000	June 2026
106	9	275	24 Kelly Street	$640,000	Dec 2026
108	10(CNR)	294.4	24 Kelly Street	$660,000	Dec 2026
109	9	274.9	24 Kelly Street	$640,000	Dec 2026
115	11.8(CNR)	316.1	24 Kelly Street	$680,000	Dec 2026
124	9	287.6	24 Kelly Street	$650,000	Dec 2026
155	9	287	24 Kelly Street	$650,000	Dec 2026
164/172	9	287	24 Kelly Street	$650,000	Dec 2026
168	9	287	24 Kelly Street	$650,000	Dec 2026
115	11.8(CNR)	316.1	25 Kelly Street	$680,000	Dec 2026
121	11.8(CNR)	316.1	24 Kelly Street	$680,000	Dec 2026
146	10.8(CNR)	329.2	24 Kelly Street	$690,000	Dec 2026
129/130	9	319.5	24 Kelly Street	$685,000	Dec 2026
123	9	308.7	24 Kelly Street	$670,000	Dec 2026
125	9	287.6	24 Kelly Street	$640,000	Dec 2026
173	10.8(CNR)	326.7	24 Kelly Street	$690,000	Dec 2026
1/2	10	305	Sixteenth Ave	$671,000	April 2026
4/5/6/7/8/9	9	329	Sixteenth Ave	$691,000	April 2026
12	10	365	Sixteenth Ave	$741,000	April 2026
15/16/17	10	357	Sixteenth Ave	$725,000	April 2026
22	13.2	305	Sixteenth Ave	$815,000	April 2026
22/23/24/27	9	302	Sixteenth Ave	$664,000	April 2026
28/29	10	326	Sixteenth Ave	$720,000	April 2026
33	10	320	Sixteenth Ave	$700,000	April 2026
34/35/36	10	315	Sixteenth Ave	$690,000	April 2026
`;

function parsePrice(priceGuide: string): { price: number | null; tags: string[] } {
  if (typeof priceGuide !== 'string') {
    return { price: null, tags: [] };
  }
  const priceMatch = priceGuide.match(/\$([\d,]+)/);
  const price = priceMatch ? parseInt(priceMatch[1].replace(/,/g, ""), 10) : null;

  const tagMatch = priceGuide.match(/\(([^)]+)\)/);
  const tags = tagMatch ? tagMatch[1].split(',').map(tag => tag.trim()) : [];
  
  return { price, tags };
}

export const properties: Property[] = rawData
  .trim()
  .split('\n')
  .map((line, index) => {
    const parts = line.split('	');
    if (parts.length < 6) return null;

    const [lot, frontage, size, address, priceGuide, regoDue] = parts;
    const { price, tags } = parsePrice(priceGuide);

    return {
      id: `${index}-${lot}`,
      lot,
      frontage,
      size: parseFloat(size) || null,
      address,
      price: price,
      priceText: priceGuide,
      regoDue,
      tags,
      features: [], // Add features if available in your data
    };
  })
  .filter((p): p is Property => p !== null);

export function propertyDataToCsv(properties: Property[]): string {
    const header = 'id,lot,frontage,size,address,price,regoDue,tags,features\n';
    const rows = properties.map(p => 
        [
            p.id,
            p.lot,
            p.frontage,
            p.size,
            `"${p.address.replace(/"/g, '""')}"`,
            p.price,
            p.regoDue,
            `"${p.tags.join(', ')}"`,
            `"${p.features?.join(', ')}"`
        ].join(',')
    ).join('\n');
    return header + rows;
}
