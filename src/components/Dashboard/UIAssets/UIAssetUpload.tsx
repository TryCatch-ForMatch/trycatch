
'use client';

import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import { getApiErrorMessage } from '@/lib/axios/get-api-error-message';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/ui/input-field';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';

export default function UIAssetUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();

    if (!file) {
      return toast.error('Selecione uma imagem.');
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', 'ui_assets');

      const { data } = await apiTryCatch.post('/upload/ui-assets', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (data?.data?.url) {
        toast.success('Imagem enviada com sucesso!');
        window.dispatchEvent(new Event('ui-assets:refresh'));
        setFile(null);
      } else {
        toast.error('URL da imagem não retornada');
      }
    } catch (error: unknown) {
      toast.error(
        getApiErrorMessage(error, 'Erro ao enviar imagem.')
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="mx-auto mt-1 max-w-4xl rounded-2xl p-6 shadow-lg">
      <form onSubmit={handleUpload} className="space-y-4">
        <InputField
          className="p-10"
          type="file"
          accept="image/*"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
        />

        <Button type="submit" disabled={loading} className="w-full">
          {loading ? 'Enviando...' : 'Enviar Imagem'}
        </Button>
      </form>
    </Card>
  );
}
