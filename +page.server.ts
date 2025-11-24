import { fail, type RequestEvent } from '@sveltejs/kit';

export async function load() {
  try {
    const response = await fetch('https://jsonplaceholder.typicode.com/posts');
    if (!response.ok) {
      throw new Error('Error al cargar publicaciones');
    }
    const posts = await response.json();
    return { posts };
  } catch (error) {
    console.error('Error en load:', error);
    return { posts: [], error: 'No se pudieron cargar las publicaciones' };
  }
}

export const actions = {
  crear: async ({ request }: RequestEvent) => {
    const formData = await request.formData();
    const title = formData.get('title')?.toString().trim();
    const body = formData.get('body')?.toString().trim();

    if (!title || !body) {
      return fail(400, { message: 'Título y cuerpo son obligatorios' });
    }

    try {
      const response = await fetch('https://jsonplaceholder.typicode.com/posts', {
        method: 'POST',
        body: JSON.stringify({ title, body, userId: 1 }),
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) {
        throw new Error('Error en la creación');
      }

      const newPost = await response.json();
      return { success: true, newPost };
    } catch (error) {
      console.error('Error en crear:', error);
      return fail(500, { message: 'Error al crear la publicación' });
    }
  },

  actualizar: async ({ request }: RequestEvent) => {
    const formData = await request.formData();
    const id = formData.get('id')?.toString();
    const title = formData.get('title')?.toString().trim();
    const body = formData.get('body')?.toString().trim();

    if (!id || !title || !body) {
      return fail(400, { message: 'ID, título y cuerpo son obligatorios' });
    }

    try {
      const response = await fetch(`https://jsonplaceholder.typicode.com/posts/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ id: parseInt(id), title, body, userId: 1 }),
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) {
        throw new Error('Error en la actualización');
      }

      const updatedPost = await response.json();
      return { success: true, updatedPost };
    } catch (error) {
      console.error('Error en actualizar:', error);
      return fail(500, { message: 'Error al actualizar la publicación' });
    }
  },

  eliminar: async ({ request }: RequestEvent) => {
    const formData = await request.formData();
    const id = formData.get('id')?.toString();

    if (!id) {
      return fail(400, { message: 'ID es obligatorio' });
    }

    try {
      const response = await fetch(`https://jsonplaceholder.typicode.com/posts/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error('Error en la eliminación');
      }

      return { success: true };
    } catch (error) {
      console.error('Error en eliminar:', error);
      return fail(500, { message: 'Error al eliminar la publicación' });
    }
  }
};
