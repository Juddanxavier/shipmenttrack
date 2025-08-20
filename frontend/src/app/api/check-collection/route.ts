import { NextRequest, NextResponse } from 'next/server';
import { serverDatabases } from '@/config/appwrite.server';

export const runtime = 'nodejs';

// GET /api/check-collection - Check collection attributes
export async function GET(req: NextRequest) {
  try {
    console.log('🔍 Check collection: Starting...');

    // Get collection details
    try {
      const collection = await serverDatabases.getCollection('appshipment_db', 'notifications');
      console.log('✅ Check collection: Collection exists:', collection.$id);

      // Get collection attributes
      const attributes = await serverDatabases.listAttributes('appshipment_db', 'notifications');
      console.log('✅ Check collection: Attributes:', attributes.attributes.length);

      return NextResponse.json({
        success: true,
        collection: {
          id: collection.$id,
          name: collection.name,
          attributes: attributes.attributes.map((attr) => ({
            key: attr.key,
            type: attr.type,
            required: attr.required,
            array: attr.array,
            default: 'default' in attr ? attr.default : undefined,
          })),
        },
      });
    } catch (error) {
      console.error('❌ Check collection: Error getting collection:', error);
      return NextResponse.json(
        { error: 'Failed to get collection', details: error },
        { status: 500 },
      );
    }
  } catch (error) {
    console.error('❌ Check collection: Unexpected error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        message: 'Check collection failed',
      },
      { status: 500 },
    );
  }
}
