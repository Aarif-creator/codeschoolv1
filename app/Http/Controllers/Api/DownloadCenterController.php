<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AcademicClass;
use App\Models\ContentShare;
use App\Models\ContentType;
use App\Models\UploadContent;
use App\Models\VideoTutorial;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class DownloadCenterController extends Controller
{
    public function bootstrap(): JsonResponse
    {
        $contents = UploadContent::with('contentType:id,name')->orderByDesc('id')->get();

        return response()->json([
            'classes' => AcademicClass::orderBy('id')->get(['id', 'name', 'sections']),
            'contentTypes' => ContentType::orderBy('id')->get(),
            'contents' => $contents,
            'shares' => ContentShare::orderByDesc('share_date')->orderByDesc('id')->get(),
            'videos' => VideoTutorial::orderByDesc('id')->get(),
        ]);
    }

    public function storeType(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string'],
        ]);

        $item = ContentType::create([
            'name' => trim($data['name']),
            'description' => trim($data['description'] ?? '') ?: 'No Description',
        ]);

        return response()->json(['item' => $item], 201);
    }

    public function updateType(Request $request, ContentType $contentType): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string'],
        ]);

        $contentType->update([
            'name' => trim($data['name']),
            'description' => trim($data['description'] ?? '') ?: 'No Description',
        ]);

        return response()->json(['item' => $contentType]);
    }

    public function destroyType(ContentType $contentType): JsonResponse
    {
        $contentType->delete();

        return response()->json(['ok' => true]);
    }

    public function uploadContent(Request $request): JsonResponse
    {
        $data = $request->validate([
            'content_type_id' => ['required', 'exists:content_types,id'],
            'file' => ['nullable', 'file', 'mimes:pdf,doc,docx,xls,xlsx,ppt,pptx,jpg,jpeg,png,webp,txt,zip', 'max:15360'],
            'youtube_url' => ['nullable', 'url', 'max:255'],
        ]);

        if (! $request->hasFile('file') && empty($data['youtube_url'])) {
            return response()->json(['message' => 'Please upload a file or provide a YouTube video link.'], 422);
        }

        $fileName = 'YouTube Video';
        $fileUrl = $data['youtube_url'] ?? '';
        $fileSize = 0;
        $mimeType = 'video/youtube';

        if ($request->hasFile('file')) {
            $file = $request->file('file');
            $ext = strtolower($file->getClientOriginalExtension() ?: 'bin');
            $storedName = Str::random(16).'.'.$ext;
            $dir = public_path('uploads/download-center');
            if (! is_dir($dir)) {
                mkdir($dir, 0755, true);
            }
            $bytes = $file->get();
            file_put_contents($dir.DIRECTORY_SEPARATOR.$storedName, $bytes);
            $fileName = $file->getClientOriginalName();
            $fileUrl = 'uploads/download-center/'.$storedName;
            $fileSize = strlen($bytes);
            $mimeType = $file->getClientMimeType() ?: 'application/octet-stream';
        }

        $item = UploadContent::create([
            'content_type_id' => $data['content_type_id'],
            'file_name' => $fileName,
            'file_url' => $fileUrl,
            'file_size' => $fileSize,
            'mime_type' => $mimeType,
            'youtube_url' => $data['youtube_url'] ?? null,
            'uploaded_by' => $request->user()?->name ?? 'Admin',
        ]);
        $item->load('contentType:id,name');

        return response()->json(['item' => $item], 201);
    }

    public function destroyContent(UploadContent $content): JsonResponse
    {
        $content->delete();

        return response()->json(['ok' => true]);
    }

    public function storeShare(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'send_to' => ['required', 'string', 'max:60'],
            'target_summary' => ['nullable', 'string', 'max:200'],
            'share_date' => ['required', 'date'],
            'valid_upto' => ['nullable', 'date'],
            'description' => ['nullable', 'string'],
            'content_ids' => ['present', 'array', 'min:1'],
            'content_ids.*' => ['integer'],
        ]);

        $item = ContentShare::create([
            ...$data,
            'shared_by' => $request->user()?->name ?? 'Admin',
        ]);

        return response()->json(['item' => $item], 201);
    }

    public function destroyShare(ContentShare $share): JsonResponse
    {
        $share->delete();

        return response()->json(['ok' => true]);
    }

    public function storeVideo(Request $request): JsonResponse
    {
        $data = $request->validate([
            'class_name' => ['required', 'string', 'max:80'],
            'section' => ['required', 'string', 'max:40'],
            'title' => ['required', 'string', 'max:200'],
            'video_link' => ['required', 'url', 'max:255'],
            'description' => ['nullable', 'string'],
        ]);

        $item = VideoTutorial::create([
            ...$data,
            'created_by' => $request->user()?->name ?? 'Admin',
        ]);

        return response()->json(['item' => $item], 201);
    }

    public function updateVideo(Request $request, VideoTutorial $video): JsonResponse
    {
        $data = $request->validate([
            'class_name' => ['required', 'string', 'max:80'],
            'section' => ['required', 'string', 'max:40'],
            'title' => ['required', 'string', 'max:200'],
            'video_link' => ['required', 'url', 'max:255'],
            'description' => ['nullable', 'string'],
        ]);

        $video->update($data);

        return response()->json(['item' => $video]);
    }

    public function destroyVideo(VideoTutorial $video): JsonResponse
    {
        $video->delete();

        return response()->json(['ok' => true]);
    }
}
