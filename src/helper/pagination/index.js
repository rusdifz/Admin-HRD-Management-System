export const paginate = async (model, page, size, filters, after) => {
    const pageSize = parseInt(size, 10);
    const totalItems = await model.count({
        where: {
            AND: filters
        }
    });

    const totalPage = Math.ceil(totalItems / pageSize);

    let skip = (page - 1) * pageSize;
    
    let data = await model.findMany({
        where: {
            AND: filters
        },
        select: after,
        take: pageSize,
        skip: skip
    });

    if (data.length === 0 && page > 1) {
        page = 1;
        skip = 0; 

        data = await model.findMany({
            where: {
                AND: filters
            },
            select: after,
            take: pageSize,
            skip: skip
        });
    }

    const hasNextPage = (skip + pageSize) < totalItems;
    const hasPreviousPage = skip > 0;

    return {
        data,
        page: parseInt(page, 10),
        size: parseInt(size, 10),
        total_items: totalItems,
        total_pages: totalPage,
        has_next_page: hasNextPage,
        has_previous_page: hasPreviousPage,
    };
};
export const paginateMaster = async (model, page, size, filters, after) => {
    const pageSize = parseInt(size, 10);
    const totalItems = await model.count({
        where: {
            AND: filters
        }
    });

    const totalPage = Math.ceil(totalItems / pageSize);

    let skip = (page - 1) * pageSize;
    
    let data = await model.findMany({
        where: {
            AND: filters
        },
        select: after,
        take: pageSize,
        skip: skip
    });

    if (data.length === 0 && page > 1) {
        page = 1;
        skip = 0; 

        data = await model.findMany({
            where: {
                AND: filters
            },
            select: after,
            take: pageSize,
            skip: skip
        });
    }

    const hasNextPage = (skip + pageSize) < totalItems;
    const hasPreviousPage = skip > 0;

    return {
        data,
        page: parseInt(page, 10),
        size: parseInt(size, 10),
        total_items: totalItems,
        total_pages: totalPage,
        has_next_page: hasNextPage,
        has_previous_page: hasPreviousPage,
    };
};

export const pagination = async (data, page, size, filters, after) => {
    let filteredData = data;
    if (filters && filters.length > 0) {
        filteredData = filteredData.filter(item => {
            return filters.every(filter => {
                return Object.keys(filter).every(key => 
                    String(item[key]).toLowerCase().includes(String(filter[key]).toLowerCase())
                );
            });
        });
    }

    const totalItems = filteredData.length;
    const totalPages = Math.ceil(totalItems / size);

    if (page > totalPages) {
        page = 1;
    }

    const startIndex = (page - 1) * size;
    const endIndex = startIndex + size;
    let paginatedData = filteredData.slice(startIndex, endIndex);

    // Filter out fields based on `after` (dataResult)
    if (after) {
        paginatedData = paginatedData.map(item => {
            let filteredItem = {};
            for (const key in after) {
                if (after[key] && item[key] !== undefined) {
                    filteredItem[key] = item[key];
                }
            }
            return filteredItem;
        });
    }
    
    const result = {
        data: paginatedData,
        page: parseInt(page),
        size: parseInt(size),
        total_items: filteredData.length,
        total_pages: Math.ceil(filteredData.length / size),
        has_next_page: endIndex < filteredData.length,
        has_previous_page: startIndex > 0,
    };

    return result;
};
