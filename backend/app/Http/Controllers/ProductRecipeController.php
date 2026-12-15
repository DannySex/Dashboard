<?php

namespace App\Http\Controllers;

use App\Models\ProductRecipe;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ProductRecipeController
{
    public function index()
    {
        return ProductRecipe::query()->with(['product', 'rawMaterial'])->orderBy('product_id')->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'product_id' => ['required', 'integer', 'exists:products,id'],
            'raw_material_id' => [
                'required',
                'integer',
                'exists:raw_materials,id',
                Rule::unique('product_recipes', 'raw_material_id')
                    ->where(fn ($query) => $query->where('product_id', $request->input('product_id'))),
            ],
            'quantity' => ['required', 'numeric', 'gt:0'],
        ]);

        return response()->json(ProductRecipe::create($data)->load(['product', 'rawMaterial']), 201);
    }

    public function update(Request $request, ProductRecipe $recipe)
    {
        $data = $request->validate([
            'product_id' => ['required', 'integer', 'exists:products,id'],
            'raw_material_id' => [
                'required',
                'integer',
                'exists:raw_materials,id',
                Rule::unique('product_recipes', 'raw_material_id')
                    ->ignore($recipe->id)
                    ->where(fn ($query) => $query->where('product_id', $request->input('product_id'))),
            ],
            'quantity' => ['required', 'numeric', 'gt:0'],
        ]);

        $recipe->update($data);

        return $recipe->refresh()->load(['product', 'rawMaterial']);
    }

    public function destroy(ProductRecipe $recipe)
    {
        $recipe->delete();

        return response()->noContent();
    }
}
