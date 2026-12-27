import { serializeJsonLd, type JsonLdData } from "@/lib/seo/structured-data";

type JsonLdProps = {
  data: JsonLdData;
};

export default function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
